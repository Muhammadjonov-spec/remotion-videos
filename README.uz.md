# Remotion Videos (`remotion-videos`)

**AI agentlar uchun mo‘ljallangan `1080×1920` (30fps) Remotion video dvigateli: `-14.0 LUFS` ovoz masteringi, 10 ta alohida vizual uslub (`01`..`10`) va gibrid SVG diagrammalar.**

> Til: [English (`README.md`)](README.md) | **O‘zbekcha**

---

## Jonli ko‘rinish va 10 ta uslub

Yuqoridagi [`README.md`](README.md) da keltirilgan `docs/images/demo-reel.gif` (`02-comic-art`) va `docs/images/styles-grid.png` to‘g‘ridan-to‘g‘ri [`examples/battery_myth/episode.json`](examples/battery_myth/episode.json) hamda `01-glow-sketch` .. `10-explainer-3d` uslub komponentlaridan render qilingan.

## Asosiy imkoniyatlar
1. **Real ovoz masteringi (`scripts/master_reels_voice.py`):** Spektral shovqin tozalash, close-mic EQ, jump-cut (`--keep-ranges`), 112 BPM ducked fon musiqasi va ikki bosqichli `loudnorm` (`-14.0 LUFS`, `<= -1.0 dBTP`).
2. **3 qavatli toza tuzilma:**
   - **Dvigatel (`src/pipeline/reels/`):** JSON asosidagi `hybrid-hero`, `hybrid-diagram`, `style-showcase`, `generic-*` va kalit so‘zli CTA (`s16_comment_cta`).
   - **Epizod manifesti (`episodes/<slug>/episode.json`):** Har video uchun bitta konfiguratsiya fayli.
   - **Izolyatsiya qilingan ishchi papkalar:** `inputs/`, `cache/`, `output/` `.gitignore` orqali alohida saqlanadi.
3. **14 ta professional skill va `--stills-only` tekshiruvi:** `.agents/skills/` va `.gemini/rules/project_rules.md` orqali `0-kadr` qoidasi, UI xavfsiz zonasi va kontrast MP4 renderdan oldin tekshiriladi.

## Tezkor o‘rnatish

```bash
git clone https://github.com/Muhammadjonov-spec/remotion-videos.git
cd remotion-videos
npm run setup
npm run workflow:styles
npm run workflow:reels -- --episode examples/battery_myth/episode.json --tts-voice uz-UZ-SardorNeural --stills-only
```

## Muallif va aloqa
- **Muallif:** Sardorbek Muhammadjonov — [sardorbekcoder.uz](https://sardorbekcoder.uz)
- **GitHub:** [Muhammadjonov-spec/remotion-videos](https://github.com/Muhammadjonov-spec/remotion-videos)
- **Email:** [muhammadjonovsardorbek07@gmail.com](mailto:muhammadjonovsardorbek07@gmail.com)
- **Instagram / Reels:** `@muhammadjonov.tech`
