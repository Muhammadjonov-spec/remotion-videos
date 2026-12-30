---
name: reel-maker
description: Make a short vertical 1080x1920 30fps video end to end in this Remotion project — script, voice mastering via master_reels_voice.py, word timing, 12-16+ visual micro-scenes across 01-10 styles via run_reels_workflow.py, still verification, cover/caption, and final H.264 render. Matn va ovozdan qisqa vertikal video yasash tartibi.
---

# Reel Maker (Flow Videos Pipeline Edition)

Mavzu, tayyor ssenariy yoki ovoz faylidan tayyor Instagram Reels (`1080×1920`, `30fps`, `-14 LUFS`) yasashning to‘liq ish tartibi. Ushbu skill [scripts/run_reels_workflow.py](file:///d:/flow_videos/create_test/scripts/run_reels_workflow.py), [scripts/master_reels_voice.py](file:///d:/flow_videos/create_test/scripts/master_reels_voice.py) va `StyledReelsWorkflow` Remotion kompozitsiyasi bilan to‘g‘ridan-to‘g‘ri ishlaydi.

Qo‘shimcha hamkor skillar: `design-mixer` (slayd rejasi), `real-sound` (audio/litsenziya nazorati), `viral-consultant` (chiqishdan oldingi tanqidiy audit), `remotion-motion-graphics` & `explainer-video` (motion sifati).

## Loyiha sozlamalari (avtomatik qo‘llanadi)
- **Format:** `1080×1920`, `30fps`, H.264 (`--crf=17`), `concurrency <= 2` (`remotion.config.ts`)
- **Til va imlo:** O‘zbek tili (lotin). Diakritika qat’iy: faqat `o‘`, `g‘`, `O‘`, `G‘` (`U+2018` egri apostrof).
- **10 ta vizual uslub (`--style`):** `01-glow-sketch` .. `10-explainer-3d` (`python scripts/run_reels_workflow.py --list-styles`) — AI-default shablonlardan deyarli foydalanilmaydi.
- **Ovoz mastering standarti:** `src/dna/voice-style-preset.json` (`reels-close-mic-dark-tech-v1`), `-14 LUFS`, true peak `<= -1 dBTP`. Foydalanuvchi ovozi asosiy; shoshilinchda `uz-UZ-SardorNeural` (Edge-TTS).
- **Tashqi API taqiqi:** Paid Gemini/OpenAI API yo‘q, foydalanuvchi ovozi tashqi bulutga yuborilmaydi.
- **Akkaunt belgisi va sarlavha:** Har bir videoda tepada doimiy **Mavzu Sarlavhasi (`topicTitle`)** + `@creator` xavfsiz zonada ko‘rinadi (`bottom ~300px`, `right ~140px`, `top ~120px` dan bo‘sh).
- **0-kadr va 2–8s qoidasi (real statistika asosida):**
  - `frame = 0` hech qachon bo‘sh/`0%` fade-in dan boshlanmaydi: kadr 0 dan tayyor sarlavha va ko‘zga tashlanadigan vizual ko‘rinishi shart.
  - `0:02–0:08` oralig‘ini sekin kirish bilan cho‘zma — eng qiziq fakt, natija yoki sir aynan `2–7` soniyada ochilsin.
- **CTA qolipi:** Har videoda mavzuga bog‘langan `Obuna bo‘ling` + kimga yuborish kerakligi (`Share`) + aniq qiymat beruvchi kalit so‘z (`kommentga PROMPT / LINK / SXEMA / ... yozing — workflow, sxema yoki GitHub skill linkini yuboramiz`).

### "Qilma" ro‘yxati (loyiha taqiqlari)
- `0-kadr` ni bo‘sh fon yoki `0%` opacity dan boshlama; `2–8s` oralig‘ini zerikarli kirish bilan cho‘zma.
- Hamma videoda bir xil shablon matn va quruq `"izohga + qoldiring"` yozma — har videoning o‘ziga xos hooki, mavzu sarlavhasi va real bonusli (`PROMPT`/`SXEMA`/`LINK`) kalit so‘zi bo‘lsin.
- AI-default ko‘rinishidagi yaltiroq/shablon 3D uslublardan deyarli foydalanma (`01–10` dan mavzuga mos toza vektor/chizma uslublarini tanla).
- `inputs/` papkasidagi foydalanuvchi yuborgan asl audio/video fayllarni **hech qachon o‘zgartirma va o‘chirma**.
- Oldingi tayyor `.mp4` fayllar ustiga yozma — har yangi variant uchun alohida `--job` nomi ber.
- Remotion animatsiyada `linear` easing, `Date.now()`, `setTimeout`, CSS `transition` yoki clamp qilinmagan `interpolate()` ishlatma.
- Tashqi video/rasmdan suv belgisi (watermark) bor kadr olma.
- `npx tsc --noEmit` paytida unrelated `src/birthday/index.tsx` fayliga tegma.

## 0. Loyiha papkalari (tartib)
- `inputs/` — foydalanuvchi tashlagan xom ovoz/video fayllar (faqat o‘qish!)
- `public/jobs/<job>/` — masterlangan audio (`voiceover_mix.wav`, `voiceover_mix.mp3`, `master_meta.json`)
- `cache/jobs/<job>/` — `props.json`, `phrases.json`, `scenes.json`, sinov kadrlar (`still_*.png`)
- `output/<job>_<styleId>.mp4` — eng so‘nggi tayyor render
- Agar eski render saqlanishi kerak bo‘lsa, yangi `--job` ishlat yoki eskisini `output/_versions/` ga ko‘chir.

## 1. Ssenariy
- **So‘zlar soni** = `uzunlik × (2.0 .. 2.5 so‘z/soniya)`. Ovozni sun’iy tezlatishga suyanma.
- **Hook birinchi qatorda:** raqam, kutilmagan ziddiyat yoki aniq savol. "Salom do‘stlar, bugun biz..." kabi kirish gap YO‘Q.
- Foydalanuvchi o‘zi yozgan/aytgan gaplarni aynan saqla.
- Har fakt/raqam uchun manba va tekshirilgan sanani izohda qayd et; manbasiz raqam to‘qima.
- Ssenariyni bitta blokda ko‘rsat va tasdiqni kut (agar foydalanuvchi *"o‘zing boshla"* demagan bo‘lsa).

## 2. Ovoz va so‘z vaqtlari
- Foydalanuvchi ovoz tashlasa, avval keraksiz dubllarni ajratib (`--keep-ranges "start-end,..."`) `scripts/master_reels_voice.py` orqali tozalab, `master_meta.json` dan **haqiqiy nutq segmentlari (`segments`)** vaqtini ol.
- Ovoz matni ssenariydan farq qilsa, ssenariy (`phrases.json`) ni aynan ovozda aytilganiga mosla va farqni foydalanuvchiga ayt.
- Taglavha (`words`), sahna almashinuvi (`scenes`) va SFX taxminga emas, `master_meta.json` vaqtlariga bog‘lanadi.
- Foydalanuvchi xohlasa, avval faqat `voiceover_mix.wav` ni eshitib ko‘rishga ber, keyin videoni render qil.

## 3. Ko‘rinish savollari (`design-mixer` bilan)
Ishni boshlashdan oldin javobi noma’lum bo‘lganlarini so‘ra: uslub (`01–10`), uzunlik (~30s vs ~60s), musiqa kayfiyati, muqova yo‘nalishi. Yangi uslub yoki custom shablon bo‘lsa, avval `--stills-only` bilan kadr ko‘rsat.

## 4. Sahnalar va Pipeline ishga tushirish
- **Har fikrga bitta tasvir, 12–16+ mikro-sahna (~1.8–2.4 s/sahna).** Faqat quruq matndan iborat zerikarli slayd yo‘q; har kadr 1-kadrdan harakatlanadi (spring, draw-on, parallax, counter).
- Taglavha, sarlavha va karta bir-birini hamda Instagram Reels pastki (`~300px`) / o‘ng (`~140px`) UI tugmalarini yopmasin.
- Tezkor ishga tushirish:
```powershell
d:\flow_videos\create_test\venv\Scripts\python.exe d:\flow_videos\create_test\scripts\run_reels_workflow.py `
  --job <job_nomi> `
  --style <01-10_styleId> `
  --voice-file inputs\<ovoz_fayli> `
  --phrases-file cache\jobs\<job_nomi>\phrases.json `
  --stills-only
```
- `--stills-only` natijasidagi barcha `cache/jobs/<job>/still_*.png` fayllarini **`read_file` bilan ko‘zdan kechir**, kesishish/overflow/kontrast xatosi bo‘lsa tuzat, shundan keyingina `--stills-only` siz to‘liq `.mp4` render qil (`--concurrency=2`).

## 5. Huquq va maxfiylik
- Boshqa ijodkorlar videosidan bir soniya ham olinmaydi.
- Begona odamlar yuzi / mashina raqami bo‘lsa xiralashtiriladi; shaxsiy ma’lumot chiqmaydi.
- Agar tashqi musiqa, rasm yoki shrift ishlatilsa, manba va litsenziyasini `output/<job>_RIGHTS.md` (yoki loyihadagi `RIGHTS.md`) ga yoz.
- AI ovoz (`edge-tts`) yoki realistik AI tasvir ishlatilsa, Instagramdagi AI belgisini yoqishni eslat.

## 6. Tekshiruv (`viral-consultant` bilan)
- Qotib qolgan kadr, uzilgan gap, uzoq jimlik bormi?
- Audio balandligi `-14 LUFS`, cho‘qqi `-1 dBTP` dan pastmi? (`loudnorm` JSON va Python RMS/peak bilan tekshir — eslatma: Remotion bundled `ffmpeg.exe` da `ebur128` filtri yo‘q).
- `viral-consultant` ning 9 nuqtasidan o‘tkaz.

## 7. Topshirish
- Yakuniy video (`output/<job>_<styleId>.mp4`), davomiyligi, fayl hajmi, tavsiya etilgan **muqova kadri** (profil 4:5/1:1 setkasida ham o‘qiladigan), **taglavha** (1-qatorda hook, oxirida bitta haqiqiy savol, 3–5 ta aniq heshteg) va nima qilingani haqida qisqa hisobot.

## Har ishdan keyin
Foydalanuvchi nimani rad etgan yoki tuzatishni so‘ragan bo‘lsa, shu fayldagi `"Qilma"` ro‘yxatiga qo‘shishni taklif qil.
