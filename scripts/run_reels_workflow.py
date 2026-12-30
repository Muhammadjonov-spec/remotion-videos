#!/usr/bin/env python3
"""
End-to-End Instagram Reels Pipeline Workflow CLI.
Unifies:
  1. Style selection across all 10 animation styles (01-glow-sketch .. 10-explainer-3d)
  2. Reusable voice mastering (src/dna/voice-style-preset.json via master_reels_voice.py)
     OR Uzbek Edge-TTS fallback if --script is supplied without --voice-file
  3. Automatic 12-16+ fast micro-scene pacing (~1.8-2.4s/scene) synced to speech segments
  4. Still verification + H.264 1080x1920 30fps Remotion render (concurrency <= 2)

Examples:
  python scripts/run_reels_workflow.py --list-styles
  python scripts/run_reels_workflow.py --job my_reel --style 05-chalkboard --voice-file inputs/voice.m4a --phrases-file phrases.json
  python scripts/run_reels_workflow.py --job my_topic --style 01-glow-sketch --script "Matn 1. Matn 2. Matn 3."
"""

import argparse
import asyncio
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

os.environ.setdefault("PYTHONPYCACHEPREFIX", str(Path(tempfile.gettempdir()) / "flow_reels_pycache"))
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
sys.path.insert(0, str(ROOT / "src" / "voice"))


def load_styles() -> list[dict]:
    data = json.loads((ROOT / "src" / "dna" / "animation-styles.json").read_text(encoding="utf-8"))
    return data["styles"]


def resolve_style(style_key: str) -> dict:
    styles = load_styles()
    k = (style_key or "08-minimal-line").strip().lower()
    for s in styles:
        if k in (s["id"].lower(), s["code"], str(int(s["code"])), s["name"].lower()) or s["id"].lower().endswith(f"-{k}"):
            return s
    for s in styles:
        if k in s["id"].lower() or k in s["name"].lower():
            return s
    raise SystemExit(f"Unknown style '{style_key}'. Run --list-styles to see all 10 options.")


def print_styles():
    styles = load_styles()
    print("\nAvailable Animation Style Options (01-10):")
    print("-" * 78)
    for s in styles:
        print(f"  {s['code']} | {s['id']:18s} | {s['renderMode']:17s} | {s['description']}")
    print()


async def synth_edge_tts_to_file(text: str, out_wav: Path, voice: str = "uz-UZ-SardorNeural"):
    import edge_tts
    from normalize import find_ffmpeg_binary

    tmp_mp3 = out_wav.with_suffix(".mp3")
    comm = edge_tts.Communicate(text, voice, rate="+6%")
    await comm.save(str(tmp_mp3))
    ffmpeg = find_ffmpeg_binary()
    subprocess.run(
        [ffmpeg, "-y", "-v", "error", "-i", str(tmp_mp3), "-ac", "1", "-ar", "48000", "-c:a", "pcm_s16le", str(out_wav)],
        check=True,
    )
    if tmp_mp3.exists():
        tmp_mp3.unlink()


def split_phrases(script_text: str) -> list[str]:
    parts = [p.strip() for p in re.split(r"(?<=[.!?—])\s+", script_text.strip()) if p.strip()]
    return parts if parts else [script_text.strip()]


def build_auto_scenes(phrases: list[str], segments: list[dict], total_frames: int, fps: int = 30) -> list[dict]:
    """
    Splits speech into 12-16+ fast visual micro-scenes (~1.6-2.5s each) automatically.
    If fewer phrases than 12, subdivides longer segments into 2 visual beats.
    """
    raw_slots = []
    for idx, seg in enumerate(segments):
        phrase = phrases[min(idx, len(phrases) - 1)]
        s_f = int(round(seg["startMs"] * fps / 1000.0))
        e_f = int(round(seg["endMs"] * fps / 1000.0))
        dur = max(24, e_f - s_f)
        words = phrase.split()
        # Subdivide segments >= 2.6s (78 frames) into 2 brisk visual micro-beats
        if dur >= 78 and len(words) >= 6:
            mid_f = s_f + dur // 2
            mid_w = len(words) // 2
            raw_slots.append((s_f, mid_f, " ".join(words[:mid_w])))
            raw_slots.append((mid_f, e_f, " ".join(words[mid_w:])))
        else:
            raw_slots.append((s_f, e_f, phrase))

    # Contiguous timeline with zero gaps
    templates_cycle = ["generic-headline", "generic-contrast", "generic-stat", "generic-headline"]
    scenes = []
    for i, (sf, ef, txt) in enumerate(raw_slots):
        start_f = 0 if i == 0 else scenes[-1]["endFrame"]
        end_f = total_frames if i == len(raw_slots) - 1 else max(start_f + 24, ef)
        clean_words = [w.strip(".,!?—:") for w in txt.split() if len(w.strip(".,!?—:")) >= 4]
        hi_word = clean_words[-1] if clean_words else ""
        # Detect numeric stat if present in text
        num_match = re.search(r"\d+(?:[.,]\d+)?[%×x]?", txt)
        if i == len(raw_slots) - 1:
            tpl = "s16_comment_cta"
        elif i == len(raw_slots) - 2 and len(raw_slots) >= 4:
            tpl = "s15_save_bookmark"
        elif num_match:
            tpl = "generic-stat"
        else:
            tpl = templates_cycle[i % len(templates_cycle)]

        scenes.append(
            {
                "id": f"auto_{i+1:02d}",
                "template": tpl,
                "index": i + 1,
                "startFrame": start_f,
                "endFrame": end_f,
                "durationFrames": max(1, end_f - start_f),
                "title": txt,
                "highlightWord": hi_word,
                "statValue": num_match.group(0) if num_match else None,
                "subtitle": "ASOSIY FIKR" if i == 0 else ("YAKUN" if i == len(raw_slots) - 1 else f"QISM {i+1}"),
            }
        )
    # Strip None values so Zod optional validation passes cleanly
    return [{k: v for k, v in sc.items() if v is not None} for sc in scenes]


def build_words(phrases: list[str], segments: list[dict], fps: int = 30) -> list[dict]:
    words = []
    for idx, seg in enumerate(segments):
        phrase = phrases[min(idx, len(phrases) - 1)]
        toks = phrase.split()
        if not toks:
            continue
        weights = [max(2, len(t)) for t in toks]
        tot_w = sum(weights)
        dur = max(120, seg["endMs"] - seg["startMs"])
        cur = float(seg["startMs"])
        for tok, w in zip(toks, weights):
            wd = dur * (w / tot_w)
            st = int(round(cur))
            en = int(round(cur + wd))
            sf = int(round(st * fps / 1000.0))
            ef = max(sf + 1, int(round(en * fps / 1000.0)))
            words.append({"word": tok, "startMs": st, "endMs": max(st + 60, en), "startFrame": sf, "endFrame": ef})
            cur += wd
    return words


def align_segments_to_phrases(phrases: list[str], segments: list[dict]) -> list[dict]:
    """
    Matches N spoken phrases to M detected VAD speech segments cleanly.
    - If M > N: greedily merges the smallest silence gaps between adjacent segments.
    - If M < N: proportionally splits the longest segments across remaining phrases.
    """
    if not segments:
        return [{"index": i, "startMs": i * 2500, "endMs": (i + 1) * 2500} for i in range(len(phrases))]

    segs = [{"startMs": int(s["startMs"]), "endMs": int(s["endMs"])} for s in segments]

    while len(segs) > len(phrases) and len(segs) > 1:
        # Find adjacent pair with smallest silence gap
        gaps = [(segs[i + 1]["startMs"] - segs[i]["endMs"], i) for i in range(len(segs) - 1)]
        _, best_i = min(gaps, key=lambda g: g[0])
        segs[best_i]["endMs"] = segs[best_i + 1]["endMs"]
        segs.pop(best_i + 1)

    while len(segs) < len(phrases):
        # Split longest segment at the midpoint proportional to word count
        longest_i = max(range(len(segs)), key=lambda i: segs[i]["endMs"] - segs[i]["startMs"])
        s = segs[longest_i]
        mid = s["startMs"] + (s["endMs"] - s["startMs"]) // 2
        segs[longest_i : longest_i + 1] = [
            {"startMs": s["startMs"], "endMs": mid},
            {"startMs": mid, "endMs": s["endMs"]},
        ]

    return [{"index": i, "startMs": s["startMs"], "endMs": s["endMs"]} for i, s in enumerate(segs)]


def build_scenes_from_episode(
    raw_scenes: list[dict],
    aligned_segs: list[dict],
    total_frames: int,
    job_slug: str,
    fps: int = 30,
) -> list[dict]:
    """Resolves episode manifest scenes with phraseRange/splitFrac onto exact frames and verifies hero assets."""
    scenes: list[dict] = []
    n = len(raw_scenes)
    for i, item in enumerate(raw_scenes):
        sc = dict(item)
        sc.setdefault("id", f"ep_{i+1:02d}")
        sc["index"] = i + 1

        if "startFrame" in sc and "endFrame" in sc:
            sf = int(sc["startFrame"])
            ef = int(sc["endFrame"])
        else:
            p_range = sc.pop("phraseRange", [min(i, len(aligned_segs) - 1), min(i, len(aligned_segs) - 1)])
            p0 = max(0, min(len(aligned_segs) - 1, int(p_range[0])))
            p1 = max(p0, min(len(aligned_segs) - 1, int(p_range[1])))
            base_s_ms = aligned_segs[p0]["startMs"]
            base_e_ms = aligned_segs[p1]["endMs"]

            split_frac = sc.pop("splitFrac", None)
            if split_frac and len(split_frac) == 2:
                span = max(120, base_e_ms - base_s_ms)
                s_ms = base_s_ms + span * float(split_frac[0])
                e_ms = base_s_ms + span * float(split_frac[1])
            else:
                s_ms = base_s_ms
                e_ms = base_e_ms

            sf = 0 if i == 0 else scenes[-1]["endFrame"]
            if split_frac and float(split_frac[0]) > 0.01:
                sf = max(scenes[-1]["endFrame"] if scenes else 0, int(round(s_ms * fps / 1000.0)))
            ef = total_frames if i == n - 1 else max(sf + 18, int(round(e_ms * fps / 1000.0)))

        sc["startFrame"] = sf
        sc["endFrame"] = ef
        sc["durationFrames"] = max(1, ef - sf)

        img = sc.get("imageSrc")
        if isinstance(img, str) and img.strip():
            rel = img.strip().lstrip("/")
            if "/" not in rel:
                rel = f"jobs/{job_slug}/{rel}"
            asset_disk = ROOT / "public" / rel
            if asset_disk.is_file():
                sc["imageSrc"] = rel
            else:
                print(f"[WORKFLOW] Notice: Hero image not found yet at {asset_disk} -> using placeholder card.")
                sc.pop("imageSrc", None)

        scenes.append(sc)

    return scenes


def resolve_episode_manifest(ep_arg: str) -> tuple[dict, str]:
    p = Path(ep_arg)
    if not p.is_file():
        candidate = ROOT / "episodes" / ep_arg / "episode.json"
        if candidate.is_file():
            p = candidate
        elif (ROOT / "episodes" / f"{ep_arg}.json").is_file():
            p = ROOT / "episodes" / f"{ep_arg}.json"
        else:
            raise SystemExit(f"Episode manifest not found: {ep_arg} (expected episodes/<slug>/episode.json)")
    data = json.loads(p.read_text(encoding="utf-8"))
    default_slug = p.parent.name if p.name == "episode.json" else p.stem
    return data, str(data.get("job") or default_slug)


def find_browser_executable() -> str | None:
    """Locate Chrome/Chromium cleanly across Windows, macOS, and Linux, or None to let Remotion manage it."""
    env_browser = os.environ.get("REMOTION_CHROME_EXECUTABLE", "").strip()
    if env_browser and Path(env_browser).is_file():
        return env_browser

    if sys.platform == "win32":
        candidates = [
            Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe"),
            Path(r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"),
            Path(os.environ.get("LOCALAPPDATA", "")) / "Google" / "Chrome" / "Application" / "chrome.exe",
        ]
        for c in candidates:
            if c.is_file():
                return str(c)
    elif sys.platform == "darwin":
        candidates = [
            Path("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"),
            Path("/Applications/Chromium.app/Contents/MacOS/Chromium"),
        ]
        for c in candidates:
            if c.is_file():
                return str(c)
    else:
        for name in ("google-chrome", "chromium", "chromium-browser", "chrome"):
            found = shutil.which(name)
            if found:
                return found

    return None


def clean_job_cache(job_cache_dir: Path):
    removed = 0
    for pattern in ("still_*.png", "tts_raw.wav", "verify_*.png"):
        for f in job_cache_dir.glob(pattern):
            f.unlink(missing_ok=True)
            removed += 1
    if removed:
        print(f"[WORKFLOW] --clean-cache removed {removed} temporary files in {job_cache_dir}")


def run_workflow(args):
    episode_cfg: dict = {}
    ep_job = args.job
    if args.episode:
        episode_cfg, ep_job = resolve_episode_manifest(args.episode)

    effective_style = args.style or episode_cfg.get("styleId") or "08-minimal-line"
    style = resolve_style(effective_style)
    raw_job = args.job if (args.job and args.job != "reels_demo") else ep_job
    job_slug = re.sub(r"[^a-zA-Z0-9_-]+", "_", raw_job).strip("_") or "reels_job"
    job_public_dir = ROOT / "public" / "jobs" / job_slug
    job_cache_dir = ROOT / "cache" / "jobs" / job_slug
    out_mp4 = ROOT / "output" / f"{job_slug}_{style['id']}.mp4"
    job_public_dir.mkdir(parents=True, exist_ok=True)
    job_cache_dir.mkdir(parents=True, exist_ok=True)

    print(f"[WORKFLOW] Job: {job_slug} | Style: {style['code']} - {style['name']} ({style['id']})")

    # 1. Resolve phrases
    if args.phrases_file:
        phrases = json.loads(Path(args.phrases_file).read_text(encoding="utf-8"))
    elif episode_cfg.get("phrases"):
        phrases = list(episode_cfg["phrases"])
    elif args.script:
        phrases = split_phrases(args.script)
    else:
        raise SystemExit("Provide --episode, --phrases-file, or --script.")

    # 2. Voice mastering (Stage 1)
    voice_arg = args.voice_file or str(episode_cfg.get("voiceFile") or "")
    keep_ranges = args.keep_ranges or str(episode_cfg.get("keepRanges") or "")
    if voice_arg and Path(ROOT / voice_arg if not Path(voice_arg).is_absolute() else voice_arg).is_file():
        voice_input = Path(voice_arg) if Path(voice_arg).is_absolute() else (ROOT / voice_arg)
    else:
        if voice_arg:
            print(f"[WORKFLOW] Specified voiceFile '{voice_arg}' not on disk yet -> synthesizing temporary Edge-TTS preview.")
        voice_input = job_cache_dir / "tts_raw.wav"
        print(f"[WORKFLOW] Synthesizing Uzbek TTS ({args.tts_voice})...")
        asyncio.run(synth_edge_tts_to_file(" ".join(phrases), voice_input, args.tts_voice))

    from master_reels_voice import master_voice

    preset_path = ROOT / "src" / "dna" / "voice-style-preset.json"
    master_voice(voice_input, job_public_dir, preset_path, keep_ranges)

    meta = json.loads((job_public_dir / "master_meta.json").read_text(encoding="utf-8"))
    fps = 30
    total_frames = int(meta["totalFrames"])
    aligned_segs = align_segments_to_phrases(phrases, meta["segments"])

    # 3. Words & Scenes (Stage 2 & 3)
    words = build_words(phrases, aligned_segs, fps=fps)
    if args.scenes_json:
        scenes = json.loads(Path(args.scenes_json).read_text(encoding="utf-8"))
    elif episode_cfg.get("scenes"):
        scenes = build_scenes_from_episode(episode_cfg["scenes"], aligned_segs, total_frames, job_slug, fps=fps)
    else:
        scenes = build_auto_scenes(phrases, aligned_segs, total_frames, fps=fps)

    default_handle = os.environ.get("REELS_ACCOUNT_HANDLE", "@muhammadjonov.tech")
    topic_title = args.topic_title or str(episode_cfg.get("topicTitle") or "")
    account = args.account if args.account else str(episode_cfg.get("accountHandle") or default_handle)

    props = {
        "fps": fps,
        "totalFrames": total_frames,
        "styleId": style["id"],
        "topicTitle": topic_title,
        "accountHandle": account,
        "audioSrc": f"jobs/{job_slug}/voiceover_mix.wav",
        "scenes": scenes,
        "words": words,
        "speechEnvelope": meta["speechEnvelope"],
    }
    props_path = job_cache_dir / "props.json"
    props_path.write_text(json.dumps(props, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[WORKFLOW] Props built: {len(scenes)} scenes, {len(words)} words, {total_frames} frames ({meta['totalSec']}s)")

    # 4. Verification Stills (Stage 4)
    browser_exe = find_browser_executable()
    browser_flag = [f"--browser-executable={browser_exe}"] if browser_exe else []
    npx_bin = "npx.cmd" if os.name == "nt" else "npx"

    sample_frames = sorted(set([
        0,
        min(total_frames - 1, total_frames // 3),
        min(total_frames - 1, (2 * total_frames) // 3),
        max(0, total_frames - 25),
    ]))
    for sf in sample_frames:
        still_out = job_cache_dir / f"still_{sf}.png"
        subprocess.run(
            [npx_bin, "remotion", "still", "src/remotion/index.ts", "StyledReelsWorkflow", str(still_out), f"--frame={sf}", f"--props={props_path}", "--overwrite", *browser_flag],
            cwd=str(ROOT),
            check=True,
        )
    print(f"[WORKFLOW] Rendered {len(sample_frames)} verification stills in {job_cache_dir}")

    if args.stills_only:
        print("[WORKFLOW] --stills-only enabled; skipping MP4 encode.")
        return

    # 5. Final MP4 Render (Stage 5)
    subprocess.run(
        [npx_bin, "remotion", "render", "src/remotion/index.ts", "StyledReelsWorkflow", str(out_mp4), f"--props={props_path}", "--codec=h264", "--crf=17", "--concurrency=2", "--overwrite", *browser_flag],
        cwd=str(ROOT),
        check=True,
    )
    print(f"[WORKFLOW] Done! Final video: {out_mp4}")

    if args.clean_cache:
        clean_job_cache(job_cache_dir)


def main():
    parser = argparse.ArgumentParser(description="Unified 10-Style Instagram Reels Workflow CLI.")
    parser.add_argument("--list-styles", action="store_true", help="List all 10 available animation style options")
    parser.add_argument("--episode", default="", help="Episode manifest slug (episodes/<slug>/episode.json) or JSON path")
    parser.add_argument("--job", default="reels_demo", help="Job slug name")
    parser.add_argument("--style", default="", help="Style code/id override (01..10)")
    parser.add_argument("--voice-file", default="", help="Path to user voice audio/video file")
    parser.add_argument("--keep-ranges", default="", help="Comma-separated kept speech ranges in sec (e.g. '1.95-20.72,27.38-33.40')")
    parser.add_argument("--script", default="", help="Full script text (used if --phrases-file is not provided)")
    parser.add_argument("--phrases-file", default="", help="JSON array of spoken phrases matching voice segments")
    parser.add_argument("--scenes-json", default="", help="Optional custom scenes JSON array")
    parser.add_argument("--topic-title", default="", help="Persistent top topic header shown across the Reel")
    parser.add_argument("--account", default="", help="Account handle shown in top header (defaults to episode.json or REELS_ACCOUNT_HANDLE or @muhammadjonov.tech)")
    parser.add_argument("--tts-voice", default=os.environ.get("REELS_TTS_VOICE", "en-US-AndrewNeural"), help="Edge-TTS fallback voice if no --voice-file (e.g. en-US-AndrewNeural, uz-UZ-SardorNeural)")
    parser.add_argument("--stills-only", action="store_true", help="Render verification stills without encoding full MP4")
    parser.add_argument("--clean-cache", action="store_true", help="Remove temporary still_*.png / tts_raw.wav after MP4 render")
    args = parser.parse_args()

    if args.list_styles:
        print_styles()
        return

    run_workflow(args)


if __name__ == "__main__":
    main()
