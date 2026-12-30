#!/usr/bin/env python3
"""
src/voice/edge_tts_helper.py
Helper script for streaming Microsoft Edge-TTS audio and word boundaries.
Invoked by src/voice/edge-tts-fallback.ts or CLI.
"""

import os
import sys
import html
import json
import wave
import asyncio
import argparse
from pathlib import Path

try:
    import numpy as np
    HAS_NUMPY = True
except ImportError:
    HAS_NUMPY = False

try:
    import edge_tts
    HAS_EDGE_TTS = True
except ImportError:
    HAS_EDGE_TTS = False


def calculate_word_frames(words_data: list, fps: int = 30) -> list:
    """Format and map subtitle words to Remotion frame numbers."""
    result = []
    for idx, item in enumerate(words_data):
        w = item["word"].strip()
        if not w:
            continue
        start_ms = max(0, int(item["startMs"]))
        end_ms = max(start_ms, int(item["endMs"]))
        start_frame = int(round(start_ms * fps / 1000.0))
        end_frame = max(start_frame + 1, int(round(end_ms * fps / 1000.0)))
        highlight = len(w) >= 6 or (idx % 4 == 0)

        result.append({
            "word": w,
            "startMs": start_ms,
            "endMs": end_ms,
            "startFrame": start_frame,
            "endFrame": end_frame,
            "highlight": highlight
        })
    return result


def compute_speech_envelope(wav_path: Path, fps: int = 30) -> list:
    """Compute per-frame normalized RMS speech amplitude (0.0..1.0) from a PCM WAV file."""
    if not HAS_NUMPY or not wav_path.is_file() or wav_path.suffix.lower() != ".wav":
        return []
    try:
        with wave.open(str(wav_path), "rb") as wf:
            sample_rate = wf.getframerate()
            n_channels = wf.getnchannels()
            n_frames = wf.getnframes()
            raw = wf.readframes(n_frames)
        samples = np.frombuffer(raw, dtype=np.int16).astype(np.float32)
        if n_channels > 1:
            samples = samples.reshape(-1, n_channels).mean(axis=1)
        samples_per_video_frame = max(1, int(round(sample_rate / float(fps))))
        total_video_frames = int(np.ceil(len(samples) / float(samples_per_video_frame)))
        rms_vals = []
        for f_idx in range(total_video_frames):
            start = f_idx * samples_per_video_frame
            end = min(len(samples), start + samples_per_video_frame)
            chunk = samples[start:end]
            rms = float(np.sqrt(np.mean(chunk ** 2))) if len(chunk) > 0 else 0.0
            rms_vals.append(rms)
        if not rms_vals:
            return []
        peak = float(np.percentile(rms_vals, 95)) or 1.0
        return [round(min(1.0, r / peak), 3) for r in rms_vals]
    except Exception:
        return []


async def run_edge_tts(text: str, voice: str, audio_out: str, json_out: str = "", fps: int = 30, rate: str = "-5%"):
    if not HAS_EDGE_TTS:
        raise RuntimeError("edge-tts library is not installed in Python environment")

    clean_text = html.unescape(text).strip()
    communicate = edge_tts.Communicate(clean_text, voice, rate=rate)
    audio_bytes = bytearray()
    raw_words = []
    raw_sentences = []

    async for chunk in communicate.stream():
        c_type = chunk.get("type")
        if c_type == "audio":
            audio_bytes.extend(chunk.get("data", b""))
        elif c_type == "WordBoundary":
            # 100-nanoseconds to milliseconds
            start_ms = int(round(chunk.get("offset", 0) / 10000.0))
            dur_ms = int(round(chunk.get("duration", 0) / 10000.0))
            w = chunk.get("text", "").strip()
            if w:
                raw_words.append({
                    "word": w,
                    "startMs": start_ms,
                    "endMs": start_ms + max(50, dur_ms)
                })
        elif c_type == "SentenceBoundary":
            start_ms = int(round(chunk.get("offset", 0) / 10000.0))
            dur_ms = int(round(chunk.get("duration", 0) / 10000.0))
            s_text = chunk.get("text", "").strip()
            if s_text:
                raw_sentences.append({
                    "text": s_text,
                    "startMs": start_ms,
                    "endMs": start_ms + max(100, dur_ms)
                })

    # Save audio bytes
    audio_path = Path(audio_out).resolve()
    audio_path.parent.mkdir(parents=True, exist_ok=True)
    with open(audio_path, "wb") as f:
        f.write(audio_bytes)

    # Convert to WAV if output requires WAV
    if audio_path.suffix.lower() == ".wav":
        try:
            from normalize import find_ffmpeg_binary
            ffmpeg_bin = find_ffmpeg_binary()
            temp_mp3 = audio_path.with_suffix(".temp.mp3")
            with open(temp_mp3, "wb") as f:
                f.write(audio_bytes)
            import subprocess
            subprocess.run(
                [ffmpeg_bin, "-y", "-v", "error", "-i", str(temp_mp3), "-ac", "1", "-ar", "24000", "-c:a", "pcm_s16le", str(audio_path)],
                check=True, timeout=20
            )
            if temp_mp3.is_file():
                temp_mp3.unlink()
        except Exception as conv_err:
            print(f"[EDGE-TTS-HELPER] WAV conversion fallback: {conv_err}", file=sys.stderr)

    # Process word boundaries
    final_subtitles = []
    if raw_words:
        final_subtitles = calculate_word_frames(raw_words, fps=fps)
    elif raw_sentences:
        # Interpolate words from sentence boundaries
        words_from_sentences = []
        for s in raw_sentences:
            s_words = [w.strip() for w in s["text"].split() if w.strip()]
            if not s_words:
                continue
            s_dur = s["endMs"] - s["startMs"]
            total_chars = max(1, sum(len(w) for w in s_words))
            cur_ms = s["startMs"]

            for w in s_words:
                w_dur = max(80, int(round(s_dur * (len(w) / float(total_chars)))))
                words_from_sentences.append({
                    "word": w,
                    "startMs": cur_ms,
                    "endMs": cur_ms + w_dur
                })
                cur_ms += w_dur + 20

        final_subtitles = calculate_word_frames(words_from_sentences, fps=fps)
    else:
        # Acoustic word fallback based on text and audio length
        words = [w.strip() for w in text.split() if w.strip()]
        total_audio_ms = max(1000, len(words) * 350)
        total_chars = max(1, sum(len(w) for w in words))
        cur_ms = 80
        fallback_words = []
        for w in words:
            w_dur = max(100, int(round((total_audio_ms - 160) * (len(w) / float(total_chars)))))
            fallback_words.append({
                "word": w,
                "startMs": cur_ms,
                "endMs": cur_ms + w_dur
            })
            cur_ms += w_dur + 30
        final_subtitles = calculate_word_frames(fallback_words, fps=fps)

    # Compute per-frame speech envelope for talking character lip-sync
    speech_envelope = compute_speech_envelope(audio_path, fps=fps)

    # Save subtitles JSON if requested
    if json_out:
        json_path = Path(json_out).resolve()
        json_path.parent.mkdir(parents=True, exist_ok=True)
        with open(json_path, "w", encoding="utf-8") as f:
            json.dump(final_subtitles, f, indent=2, ensure_ascii=False)
        if speech_envelope:
            env_path = json_path.parent / "speech-envelope.json"
            with open(env_path, "w", encoding="utf-8") as f:
                json.dump(speech_envelope, f)

    # Print JSON output to stdout for the caller (Node.js)
    out_obj = {
        "success": True,
        "audioPath": str(audio_path),
        "wordCount": len(final_subtitles),
        "subtitles": final_subtitles,
        "speechEnvelope": speech_envelope,
    }
    print(json.dumps(out_obj, ensure_ascii=False))


def main():
    parser = argparse.ArgumentParser(description="Edge-TTS speech synthesis with word boundary subtitles.")
    parser.add_argument("--text", required=True, help="Text to speak")
    parser.add_argument("--voice", default="uz-UZ-SardorNeural", help="Voice model (uz-UZ-SardorNeural or uz-UZ-MadinaNeural)")
    parser.add_argument("--rate", default="-5%", help="Speech rate adjustment (e.g. -5%%, +0%%)")
    parser.add_argument("--audio-out", required=True, help="Output audio path (.mp3 or .wav)")
    parser.add_argument("--json-out", default="", help="Optional output subtitles JSON path")
    parser.add_argument("--fps", type=int, default=30, help="Remotion frame rate")

    args = parser.parse_args()
    try:
        asyncio.run(run_edge_tts(args.text, args.voice, args.audio_out, args.json_out, fps=args.fps, rate=args.rate))
    except Exception as e:
        print(f"[EDGE-TTS-HELPER] Error: {e}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
