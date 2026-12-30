---
name: real-sound
description: Build and verify the audio soundtrack of a short video — strict loudness (-14 LUFS, <= -1 dBTP), voice-first ducking, event-locked SFX, single material palette, plus either licensed real recordings (with RIGHTS.md) or the project's deterministic offline synthesis (master_reels_voice.py + generate_minimal_sfx.js). Ovoz va musiqa rejissyorligi.
---

# Real Sound (Flow Videos Edition)

Sen eshita olmaydigan filmning ovoz rejissyorisan: hamma narsani o‘lchov (`LUFS`, `dBTP`, RMS/peak, segment vaqtlari) va vizual hodisalar bilan boshqarasan.

## Loyiha sozlamalari (avtomatik qo‘llanadi)
- **Ovoz turi:** Foydalanuvchining real yozgan ovozi (`inputs/*`) yoki fallback `uz-UZ-SardorNeural`
- **Audio rejimi (2 ta rasmiy yo‘l):**
  - **A-yo‘l (Offline local pipeline — asosiy):** [scripts/master_reels_voice.py](file:///d:/flow_videos/create_test/scripts/master_reels_voice.py) (`src/dna/voice-style-preset.json`: `85 Hz` highpass, STFT spectral denoise, close-mic EQ, `3.5:1` kompressor, `112 BPM` ducked dark-tech BGM) + minimal SFX ([scripts/generate_minimal_sfx.js](file:///d:/flow_videos/create_test/scripts/generate_minimal_sfx.js): `tick.wav`, `dot-pop.wav`, `paper-whoosh.wav`, `turn-chime.wav`).
  - **B-yo‘l (Tashqi real audio / foydalanuvchi musiqasi):** Foydalanuvchi bergan yoki ochiq litsenziyali (`CC0`, `CC BY`) real tovush va musiqa treklar.
- **Platforma va nishon daraja:** Instagram Reels (`-14.0 LUFS`, true peak `<= -1.0 dBTP`, `48 kHz`).
- **O‘lchov cheklovi:** Loyihadagi Remotion bundled `ffmpeg.exe` da `ebur128` filtri yo‘q — balandlikni doim ikki bosqichli `loudnorm` JSON va Python `wave`/`numpy` RMS-peak tekshiruvi bilan o‘lcha.

## B-yo‘l (tashqi audio ishlatilganda) litsenziya qoidalari
- **Ruxsat:** O‘zingiz yozgan tovushlar; `CC0` va jamoat mulki; `CC BY` (muallif ko‘rsatilsa); tijoriy litsenziyasi aniq treklar.
- **Taqiq:** Mashhur qo‘shiqlar, boshqa videolardan yulib olingan ovoz, Instagram/TikTok’dagi "trend" audio, litsenziyasi noma’lum yoki "notijorat" (`NC`) / "o‘zgartirish mumkin emas" (`ND`) fayllar.
- Muallif huquqini aylanib o‘tish uchun tezlik yoki ohangni o‘zgartirish taqiqlanadi.

## Qadamlar
1. **Belgilar ro‘yxati:** Tasvirda nima qachon sodir bo‘ladi (hook kirishi, raqam sanog‘i, sahna almashuvi, burilish nuqtasi, yakun). Har SFX aynan bitta vizual hodisaga bog‘lanadi.
2. **Qisqa reja:** Har belgi uchun qaysi tovush (`tick.wav`, `dot-pop.wav`, `paper-whoosh.wav`, `turn-chime.wav`, real foley yoki `"hech narsa"`) kerakligini belgilash. Jimlik ham kuchli tanlov.
3. **Topish va tekshirish (tashqi audio bo‘lsa):** Har fayl uchun manba, muallif, litsenziya va havolani `RIGHTS.md` / `CREDITS.md` ga yoz.
4. **Musiqa (BGM):** Bitta trek. Eng muhim burilish oldidan pauza/tushish bo‘lsin; nutq ostida pasayib (`duckedLevel`), nutqsiz oraliqda ko‘tarilsin (`idleLevel`).
5. **Joylash va balandlik:** Pastdagi qoidalar bo‘yicha Remotion `<Audio>` / `master_reels_voice.py` da joylash.
6. **O‘lchash:** `two_pass_loudnorm` (`-14 LUFS`, `<= -1 dBTP`) bilan normalizatsiya qil va tayyor `voiceover_mix.wav` ni imkon bo‘lsa `read_file` orqali eshitib tekshir.

## Balandlik va did qoidalari
- **Nutq har doim birinchi.** Effektlar nutqdan ancha past (`volume <= 0.15–0.28`): avval past qo‘y, kerak bo‘lsa ko‘tar.
- **Bitta material palitrasi:** Minimal qog‘oz/siyoh (`08-minimal-line`, `05-chalkboard`) uchun faqat yumshoq `tick`, `dot-pop`, `paper-whoosh`, `turn-chime`; kiber/retro (`01-glow-sketch`, `04-pixel-art`, `06-ps2-style`) uchun faqat mos elektron/HUD palitrasi — hamma turdagi tovushni aralashtirma.
- **Effekt faqat ekranda nimadir sodir bo‘lganda.** Shunchaki "bezak" uchun shovqin qo‘yma.
- **Oxiri silliq yakunlanadi** (`tailHoldMs`), hech qachon keskin uzilmaydi.

## Topshirishdan oldin
- Har tovush qaysi sahna hodisasiga bog‘langani aniqmi?
- Tashqi audio ishlatilgan bo‘lsa, litsenziyasi `RIGHTS.md` da yozildimi?
- Nutq videoning barcha nuqtasida musiqadan toza va aniq eshitiladimi?
- AI ovoz ishlatilgan bo‘lsa, foydalanuvchiga Instagram AI belgisi haqida eslatildimi?
