# Antigravity Workspace Rules for Flow Videos Reels Engine

Har qanday agent ushbu loyihada ishlayotganda quyidagi qat'iy talablarga amal qilishi shart:

## 1. Asosiy Yo'nalish va Arxitektura
- Loyiha Instagram Reels (`1080x1920`, `9:16`, `30fps`) formatidagi o‘zbekcha videolarni avtomatik tarzda ishlab chiqarishga mo‘ljallangan.
- Asosiy renderlash dvigateli: **Node.js + TypeScript + Remotion v4** (`StyledReelsWorkflow`, `MinimalLineReels30s`, `MainComposition`).
- Kanal akkaunti: `@muhammadjonov.tech` (tepada doimiy **Mavzu Sarlavhasi + `@muhammadjonov.tech`** xavfsiz zonada ko‘rinadi).
- **Gibrid vizual qoidasi (Best Way):** Barcha kadrlarni AI rasmdan yasash taqiqlanadi — har videoda faqat **`1–3` ta Hero rasm** (`image-generator`, Remotion uslubi foniga mos palitrada: masalan `08-minimal-line` uchun `#F6F2EA`, `01-glow-sketch` uchun `#0B1120`) hissiyot/kirish yoki murakkab anatomik kesma uchun olinadi; asosiy **mexanizm (`7–24s`) va CTA (`24–33s`)** esa toza Remotion (`01–10`) vektor chizmalari, diagrammalar va signal nurlari bilan ishlanadi.
- **6 qismli o‘qish formati (`~33s`, `~82–94` so‘z):** `1. Hook (0–4s)` → `2. Qiziqtirish (4–7s)` → `3. Taqqoslash/Kirish (7–13s)` → `4. Asosiy sir (13–21s)` → `5. Xulosa (21–24s)` → `6. CTA: Obuna + Share + Kalit so‘z (24–33s)`. 2-qism kirish iborasi va 6-qism CTA har epizodda turlicha, shablonsiz bo‘ladi.
- Asosiy ovoz dvigateli: **Foydalanuvchi real ovozi** + lokal Python DSP mastering ([scripts/master_reels_voice.py](scripts/master_reels_voice.py), [src/dna/voice-style-preset.json](src/dna/voice-style-preset.json)); ovoz berilmasa lokal `uz-UZ-SardorNeural` (Edge-TTS) fallback ishlaydi.
- Loyiha miyyasi (Brain): Antigravity agenti (hech qanday pullik tashqi LLM API kaliti talab qilinmaydi).
- Asosiy ishlab chiqarish va nashr rejasi: [plan.md](plan.md).

## 2. Qat'iy Cheklovlar (Deny Policies)
- Hech qachon foydalanuvchidan pullik Gemini/OpenAI API kalitlarini so‘rama yoki kodga majburiy qilib yozma.
- `0-kadr` hech qachon `0%` opacity yoki bo‘sh fondan boshlanmaydi (`frame = 0` da vizual va mavzu sarlavhasi tayyor turadi); `0:02–0:08` oralig‘ida asosiy sir/natija ochilishi shart.
- `inputs/*` shaxsiy ovozlarni tashqi bulutga yuborma va o‘zgartirma.
- Remotion renderida `concurrency` parametrini **2 dan oshirma** (`--concurrency=2`, OOM dan himoya).
- Vaqtni hisoblashda `setTimeout` yoki `Date.now()` ishlatma — faqat Remotion `Frame Math` (`useCurrentFrame()`, `fps`, clamped `interpolate()`, `spring()`). `linear` easing ishlatma.
- Barcha matnlar va fayllar `UTF-8` kodirovkasida bo‘lishi shart. O‘zbekcha diakritikalar faqat `o‘`, `g‘`, `O‘`, `G‘` (`U+2018` egri apostrof) ko‘rinishida yoziladi.
- Tayyor `.mp4` fayllarni ustidan yozib yuborma — har yangi video uchun noyob `--job` slug ishlat.
- To‘liq `.mp4` renderdan oldin `--stills-only` bilan kadrlar (`cache/jobs/<job>/still_*.png`) olinib, vizual tekshirilishi shart.
- Audio balandligi standarti: **`-14.0 LUFS`**, true peak **`<= -1.0 dBTP`** (Remotion bundled `ffmpeg.exe` da `ebur128` filtri yo‘q — ikki bosqichli `loudnorm` + Python RMS/peak bilan tekshir).

## 3. Bog'liqliklar, Uslublar va Fayl Yo'llari
- **10 ta animatsiya uslubi (`01–10`):** [src/dna/animation-styles.json](src/dna/animation-styles.json) (`01-glow-sketch` .. `10-explainer-3d`).
- **Ovoz mastering shabloni:** [src/dna/voice-style-preset.json](src/dna/voice-style-preset.json) (`reels-close-mic-dark-tech-v1`).
- **Asosiy pipeline CLI:** [scripts/run_reels_workflow.py](scripts/run_reels_workflow.py) (`npm run workflow:styles`, `npm run workflow:ep -- <slug>`).
- **3 Qavatli Toza Tuzilma (per-episode `.tsx` va kesh aralashmasligi uchun):**
  1. `src/pipeline/reels/` (`StyledScenes.tsx`, `HybridScenes.tsx`): umumiy JSON-driven dvigatel (`hybrid-hero`, `hybrid-diagram`, `generic-*`, `s16_comment_cta`) — yangi epizodlar uchun yangi `.tsx` yozilmaydi.
  2. `episodes/<ep_slug>/episode.json`: har bir video uchun Git’da saqlanadigan yagona manifest (`styleId`, `topicTitle`, `phrases`, `scenes`).
  3. `.gitignore` orqali yopilgan runtime hududlar: `inputs/` (xom ovoz), `public/jobs/<ep_slug>/` (master audio + hero rasmlar), `cache/jobs/<ep_slug>/` (`props.json`, sinov kadrlar), `output/` (yakuniy `.mp4`). `--clean-cache` bayrog‘i renderdan keyin vaqtinchalik keshni tozalaydi.

## 4. Faol Skillar Xaritasi (`.agents/skills/`)
Har bir video bosqichida quyidagi 14 ta skill tegishli tartibda qo‘llanadi (`plan.md` ga qarang):
- **Reja, ssenariy va audit:** `viral-consultant`, `reel-maker`, `explainer-video`, `meme-story`, `repo-launch-video`
- **Dizayn va yo‘nalish:** `design-mixer`, `motion-art-direction`, `animation-principles`, `animated-infographic`, `chart-animation`
- **Ovoz rejissyorligi:** `real-sound`
- **Remotion texnik ijro:** `remotion-best-practices`, `remotion-motion-graphics`, `remotion-video`
