#!/usr/bin/env python3
"""
Reusable Reels Voice Mastering & BGM Mixing Engine.
Applies src/dna/voice-style-preset.json (matched to kerakli ovoz foni.mp4)
to any raw voice/video recording:
  - Extracts & cleans audio (85Hz highpass + STFT spectral denoise)
  - Optional --keep-ranges "start-end,..." to discard retakes/false starts
  - Applies close-mic broadcast EQ + 3.5:1 compression
  - Jump-cut tightens long pauses to energetic Reels cadence without changing pitch
  - Mixes ducked 112 BPM dark-tech Reels synth bed
  - Two-pass loudnorm to -14 LUFS, true peak <= -1 dBTP
"""

import argparse
import json
import math
import os
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

os.environ.setdefault("PYTHONPYCACHEPREFIX", str(Path(tempfile.gettempdir()) / "flow_reels_pycache"))
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "src" / "voice"))

import numpy as np
import torch
import torchaudio.functional as AF
from normalize import find_ffmpeg_binary

FPS = 30


def load_wav(path: Path) -> tuple[np.ndarray, int]:
    with wave.open(str(path), "rb") as wf:
        sr = wf.getframerate()
        raw = wf.readframes(wf.getnframes())
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0, sr


def save_wav(path: Path, x: np.ndarray, sr: int):
    x = np.clip(x, -0.99, 0.99)
    pcm = (x * 32767.0).astype(np.int16)
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def spectral_denoise(x: np.ndarray, noise_sample: np.ndarray, prop_decrease: float) -> np.ndarray:
    n_fft = 2048
    hop = 512
    win = torch.hann_window(n_fft)
    xt = torch.from_numpy(x)
    nt = torch.from_numpy(noise_sample)

    noise_stft = torch.stft(nt, n_fft=n_fft, hop_length=hop, window=win, return_complex=True)
    noise_mag = torch.abs(noise_stft)
    noise_thresh = torch.mean(noise_mag, dim=1, keepdim=True) + 1.65 * torch.std(noise_mag, dim=1, keepdim=True)

    sig_stft = torch.stft(xt, n_fft=n_fft, hop_length=hop, window=win, return_complex=True)
    sig_mag = torch.abs(sig_stft)
    sig_phase = torch.angle(sig_stft)

    gain = torch.clamp((sig_mag - noise_thresh) / (sig_mag + 1e-8), min=0.0, max=1.0)
    gain = gain * prop_decrease + (1.0 - prop_decrease)
    gain_smooth = torch.nn.functional.avg_pool2d(
        gain.unsqueeze(0).unsqueeze(0), kernel_size=3, stride=1, padding=1
    ).squeeze(0).squeeze(0)

    clean_stft = (sig_mag * gain_smooth) * torch.exp(1j * sig_phase)
    return torch.istft(clean_stft, n_fft=n_fft, hop_length=hop, window=win, length=len(x)).numpy()


def detect_voiced_segments(x: np.ndarray, sr: int, min_gap_ms: int = 150, min_dur_ms: int = 260):
    norm_x = x / (float(np.percentile(np.abs(x), 98)) + 1e-9) * 0.5
    hop = int(sr * 0.01)
    rms_db = np.array(
        [20.0 * math.log10(float(np.sqrt(np.mean(norm_x[i : i + hop] ** 2))) + 1e-9) for i in range(0, len(norm_x) - hop, hop)]
    )
    voiced = rms_db > -34.5
    bridge = int(min_gap_ms / 10)
    for i in range(len(voiced)):
        if not voiced[i]:
            if np.any(voiced[max(0, i - bridge) : i]) and np.any(voiced[i + 1 : min(len(voiced), i + bridge + 1)]):
                voiced[i] = True

    segs = []
    in_seg = False
    s_idx = 0
    for i, v in enumerate(voiced):
        if v and not in_seg:
            in_seg = True
            s_idx = i
        elif not v and in_seg:
            in_seg = False
            if (i - s_idx) * 10 >= min_dur_ms:
                segs.append((s_idx * 10, i * 10))
    if in_seg and (len(voiced) - s_idx) * 10 >= min_dur_ms:
        segs.append((s_idx * 10, len(voiced) * 10))
    return segs


def synthesize_tech_reels_bgm(total_samples: int, sr: int, preset_bgm: dict) -> np.ndarray:
    t = np.arange(total_samples, dtype=np.float64) / float(sr)
    bpm = float(preset_bgm.get("bpm", 112.0))
    beat_sec = 60.0 / bpm
    bar_sec = beat_sec * 4.0

    chords = [
        [110.0, 220.0, 261.63, 329.63, 392.00],
        [87.31, 174.61, 220.00, 261.63, 329.63],
        [130.81, 261.63, 329.63, 392.00, 493.88],
        [82.41, 164.81, 246.94, 293.66, 392.00],
    ]

    bgm = np.zeros(total_samples, dtype=np.float64)
    bar_idx = np.floor(t / bar_sec).astype(np.int64) % len(chords)
    bar_phase = (t % bar_sec) / bar_sec
    chord_env = np.sin(np.pi * np.clip(bar_phase, 0.0, 1.0)) ** 0.45

    for c_i, notes in enumerate(chords):
        mask = bar_idx == c_i
        if not np.any(mask):
            continue
        tm = t[mask]
        pad = np.zeros_like(tm)
        pulse = 0.55 + 0.45 * np.sin(2.0 * math.pi * (bpm / 60.0) * tm - math.pi / 2) ** 2
        pad += 0.42 * np.sin(2.0 * math.pi * notes[0] * tm) * pulse
        for n_i, freq in enumerate(notes[1:]):
            pad += (0.14 / (n_i * 0.25 + 1.0)) * (
                0.65 * np.sin(2.0 * math.pi * freq * tm)
                + 0.35 * np.sin(2.0 * math.pi * (freq * 1.003) * tm)
            )
        bgm[mask] += pad * chord_env[mask]

    beat_pos = (t / beat_sec) % 1.0
    beat_num = np.floor(t / beat_sec).astype(np.int64) % 4
    kick_env = np.exp(-beat_pos * 24.0) * ((beat_num == 0) | (beat_num == 2)).astype(np.float64)
    kick_freq = 55.0 + 65.0 * np.exp(-beat_pos * 40.0)
    bgm += 0.26 * kick_env * np.sin(2.0 * math.pi * kick_freq * t)

    off_pos = ((t + beat_sec * 0.5) / beat_sec) % 1.0
    shaker_env = np.exp(-off_pos * 45.0)
    rng = np.random.default_rng(42)
    noise = rng.normal(0.0, 1.0, size=total_samples)
    hp_noise = np.diff(noise, prepend=noise[0])
    bgm += 0.035 * shaker_env * hp_noise

    fi = min(total_samples, int(0.30 * sr))
    fo = min(total_samples, int(1.10 * sr))
    bgm[:fi] *= np.linspace(0.0, 1.0, fi)
    bgm[-fo:] *= np.linspace(1.0, 0.0, fo)

    bt = torch.from_numpy(bgm.astype(np.float32)).unsqueeze(0)
    bt = AF.lowpass_biquad(bt, sr, cutoff_freq=float(preset_bgm.get("lowpassHz", 4200.0)), Q=0.707)
    bt = AF.highpass_biquad(bt, sr, cutoff_freq=float(preset_bgm.get("highpassHz", 45.0)), Q=0.707)
    out = bt.squeeze(0).numpy()
    peak = float(np.max(np.abs(out))) or 1.0
    return (out / peak) * 0.65


def two_pass_loudnorm(ffmpeg: str, src_wav: Path, dst_wav: Path, sr: int, ln: dict):
    i_lufs = ln.get("integratedLufs", -14.0)
    tp = ln.get("truePeakDb", -1.0)
    lra = ln.get("lra", 9.0)
    p1 = subprocess.run(
        [ffmpeg, "-i", str(src_wav), "-af", f"loudnorm=I={i_lufs}:TP={tp}:LRA={lra}:print_format=json", "-f", "null", "-"],
        capture_output=True,
        text=True,
    )
    js = p1.stderr
    st = json.loads(js[js.rfind("{") : js.rfind("}") + 1])
    af = (
        f"loudnorm=I={i_lufs}:TP={tp}:LRA={lra}:"
        f"measured_I={st['input_i']}:measured_TP={st['input_tp']}:"
        f"measured_LRA={st['input_lra']}:measured_thresh={st['input_thresh']}:"
        f"offset={st['target_offset']}:linear=true"
    )
    subprocess.run(
        [ffmpeg, "-y", "-v", "error", "-i", str(src_wav), "-af", af, "-ac", "1", "-ar", str(sr), "-c:a", "pcm_s16le", str(dst_wav)],
        check=True,
    )


def master_voice(input_path: Path, out_dir: Path, preset_path: Path, keep_ranges_str: str = ""):
    preset = json.loads(preset_path.read_text(encoding="utf-8"))
    sr = int(preset.get("sampleRate", 48000))
    ffmpeg = find_ffmpeg_binary()

    out_dir.mkdir(parents=True, exist_ok=True)
    tmp_dir = out_dir / "_tmp"
    tmp_dir.mkdir(parents=True, exist_ok=True)

    raw_wav = tmp_dir / "raw_48k.wav"
    subprocess.run(
        [ffmpeg, "-y", "-v", "error", "-i", str(input_path), "-ac", "1", "-ar", str(sr), "-c:a", "pcm_s16le", str(raw_wav)],
        check=True,
    )

    x_raw, _ = load_wav(raw_wav)
    noise_sec = float(preset["noiseReduction"].get("noiseProfileDurationSec", 0.8))
    noise_prof = x_raw[: max(int(0.3 * sr), int(noise_sec * sr))].copy()

    # Slice kept ranges if provided (discards retakes cleanly)
    if keep_ranges_str.strip():
        xf = int(0.02 * sr)
        pieces = []
        for idx, tok in enumerate(keep_ranges_str.split(",")):
            a_s, b_s = tok.strip().split("-")
            s_i = max(0, int(float(a_s) * sr))
            e_i = min(len(x_raw), int(float(b_s) * sr))
            seg = x_raw[s_i:e_i].copy()
            seg[:xf] *= np.linspace(0.0, 1.0, xf, dtype=np.float32)
            seg[-xf:] *= np.linspace(1.0, 0.0, xf, dtype=np.float32)
            pieces.append(seg)
            if idx < len(keep_ranges_str.split(",")) - 1:
                pieces.append(np.zeros(int(0.28 * sr), dtype=np.float32))
        x_work = np.concatenate(pieces)
    else:
        x_work = x_raw

    # 1. Highpass + Spectral denoise
    xt = torch.from_numpy(x_work).unsqueeze(0)
    xt = AF.highpass_biquad(xt, sr, cutoff_freq=float(preset["noiseReduction"]["highpassHz"]), Q=0.707)
    x_den = spectral_denoise(xt.squeeze(0).numpy(), noise_prof, float(preset["noiseReduction"]["propDecrease"]))

    # 2. Close-mic EQ curve
    veq = torch.from_numpy(x_den).unsqueeze(0)
    for band in preset["eq"]:
        btype = band["type"]
        if btype == "bell":
            veq = AF.equalizer_biquad(veq, sr, center_freq=float(band["freqHz"]), gain=float(band["gainDb"]), Q=float(band["q"]))
        elif btype == "trebleShelf":
            veq = AF.treble_biquad(veq, sr, gain=float(band["gainDb"]), central_freq=float(band["freqHz"]), Q=float(band["q"]))
    x_eq = veq.squeeze(0).numpy()

    # 3. Broadcast compression + soft gate
    hop = int(sr * 0.008)
    env = np.zeros_like(x_eq)
    for i in range(0, len(x_eq), hop):
        end = min(len(x_eq), i + hop)
        env[i:end] = float(np.sqrt(np.mean(x_eq[i:end] ** 2))) + 1e-9
    k = int(sr * 0.032)
    env_sm = np.convolve(env, np.ones(k, dtype=np.float32) / k, mode="same")
    env_db = 20.0 * np.log10(env_sm + 1e-9)

    gate_db = float(preset["dynamics"]["gateThresholdDb"])
    comp_db_th = float(preset["dynamics"]["compressorThresholdDb"])
    ratio = float(preset["dynamics"]["compressorRatio"])

    vgain = np.ones_like(x_eq)
    below = env_db < gate_db
    vgain[below] = np.maximum(0.08, 10.0 ** ((env_db[below] - gate_db) * 0.65 / 20.0))
    above = env_db > comp_db_th
    over = env_db[above] - comp_db_th
    vgain[above] *= 10.0 ** ((-over * (1.0 - 1.0 / ratio)) / 20.0)
    x_comp = x_eq * vgain

    # 4. Jump-cut tighten pauses while recording exact phrase spans
    segs = detect_voiced_segments(x_comp, sr, min_gap_ms=145, min_dur_ms=260)
    p_cfg = preset["pauses"]
    lead_ms = int(p_cfg["leadInMs"])
    intra_ms = int(p_cfg["intraPhraseMs"])
    inter_ms = int(p_cfg["interBeatMs"])
    tail_ms = int(p_cfg["tailHoldMs"])

    pad_pre = int(0.032 * sr)
    pad_post = int(0.042 * sr)
    xf = int(0.012 * sr)

    chunks = [np.zeros(int((lead_ms / 1000.0) * sr), dtype=np.float32)]
    cursor_ms = lead_ms
    tight_segs = []

    for idx, (s_ms, e_ms) in enumerate(segs):
        sa = max(0, int((s_ms / 1000.0) * sr) - pad_pre)
        ea = min(len(x_comp), int((e_ms / 1000.0) * sr) + pad_post)
        seg_a = x_comp[sa:ea].copy()
        seg_a[:xf] *= np.linspace(0.0, 1.0, xf, dtype=np.float32)
        seg_a[-xf:] *= np.linspace(1.0, 0.0, xf, dtype=np.float32)
        seg_dur_ms = int(round((len(seg_a) / float(sr)) * 1000.0))
        tight_segs.append({"index": idx, "startMs": cursor_ms + 32, "endMs": cursor_ms + seg_dur_ms - 42})
        chunks.append(seg_a)
        cursor_ms += seg_dur_ms

        if idx < len(segs) - 1:
            raw_gap = segs[idx + 1][0] - e_ms
            kept_gap = inter_ms if raw_gap > 320 else intra_ms
            chunks.append(np.zeros(int((kept_gap / 1000.0) * sr), dtype=np.float32))
            cursor_ms += kept_gap

    chunks.append(np.zeros(int((tail_ms / 1000.0) * sr), dtype=np.float32))
    x_tight = np.concatenate(chunks)

    solo_pre = tmp_dir / "solo_pre.wav"
    solo_wav = out_dir / "voice_solo.wav"
    save_wav(solo_pre, x_tight, sr)
    two_pass_loudnorm(ffmpeg, solo_pre, solo_wav, sr, preset["loudnorm"])

    xv_norm, _ = load_wav(solo_wav)

    # 5. BGM synth + sidechain ducking
    bgm_cfg = preset["bgm"]
    bgm = synthesize_tech_reels_bgm(len(xv_norm), sr, bgm_cfg)
    v_env = np.zeros_like(xv_norm)
    for i in range(0, len(xv_norm), hop):
        end = min(len(xv_norm), i + hop)
        v_env[i:end] = float(np.sqrt(np.mean(xv_norm[i:end] ** 2)))
    kd = int(sr * 0.16)
    v_env_sm = np.convolve(v_env, np.ones(kd, dtype=np.float32) / kd, mode="same")
    speech_active = np.clip(v_env_sm / 0.04, 0.0, 1.0)
    idle_l = float(bgm_cfg["idleLevel"])
    duck_l = float(bgm_cfg["duckedLevel"])
    bgm_level = idle_l * (1.0 - speech_active) + duck_l * speech_active

    mixed = xv_norm + bgm * bgm_level
    mix_pre = tmp_dir / "mix_pre.wav"
    mix_wav = out_dir / "voiceover_mix.wav"
    mix_mp3 = out_dir / "voiceover_mix.mp3"
    save_wav(mix_pre, mixed, sr)
    two_pass_loudnorm(ffmpeg, mix_pre, mix_wav, sr, preset["loudnorm"])

    subprocess.run(
        [ffmpeg, "-y", "-v", "error", "-i", str(mix_wav), "-c:a", "libmp3lame", "-b:a", "192k", str(mix_mp3)],
        check=True,
    )

    x_final, _ = load_wav(mix_wav)
    total_ms = int(round((len(x_final) / float(sr)) * 1000.0))
    total_frames = int(round(total_ms * FPS / 1000.0))
    samples_per_frame = int(round(sr / float(FPS)))
    raw_env = [
        float(np.sqrt(np.mean(xv_norm[i * samples_per_frame : min(len(xv_norm), (i + 1) * samples_per_frame)] ** 2)))
        for i in range(total_frames)
    ]
    pk = float(np.percentile(raw_env, 95)) or 1.0
    speech_env = [round(min(1.0, v / pk), 3) for v in raw_env]

    meta = {
        "preset": preset["name"],
        "totalMs": total_ms,
        "totalSec": round(total_ms / 1000.0, 2),
        "totalFrames": total_frames,
        "segments": tight_segs,
        "speechEnvelope": speech_env,
    }
    (out_dir / "master_meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Mastered audio ready: {mix_wav} ({meta['totalSec']}s, {total_frames} frames, {len(tight_segs)} segments)")
    for s in tight_segs:
        print(f"  seg {s['index']:2d}: {s['startMs']/1000:5.2f}s -> {s['endMs']/1000:5.2f}s")


def main():
    parser = argparse.ArgumentParser(description="Reusable Reels voice mastering preset runner.")
    parser.add_argument("--input", "-i", required=True, help="Input audio/video file")
    parser.add_argument("--out-dir", "-o", required=True, help="Output directory")
    parser.add_argument(
        "--preset",
        default=str(Path(__file__).resolve().parent.parent / "src" / "dna" / "voice-style-preset.json"),
        help="Path to voice-style-preset.json",
    )
    parser.add_argument("--keep-ranges", default="", help="Optional comma-separated kept time ranges in sec, e.g. '2.0-20.7,27.3-33.4'")
    args = parser.parse_args()
    master_voice(Path(args.input), Path(args.out_dir), Path(args.preset), args.keep_ranges)


if __name__ == "__main__":
    main()
