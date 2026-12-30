---
name: meme-story
description: Plan and build a short vertical 1080x1920 30fps video as a "meme story" in this Remotion project — non-stop motion, one line of word-synced Uzbek captions, funny reaction images on key words, 0.8s punchline gap, and end card. Hazilomus kadrlar bilan qisqa video.
---

# Meme Story (Flow Videos Edition)

Bitta kulgili burilishi bor qisqa vertikal video (`1080×1920`, `30fps`): tasvir hech qachon to‘xtamaydi, ekranda faqat bitta qator so‘zma-so‘z taglavha (`words`), kerakli so‘zlarda hazil/reaksiya rasmlari chiqadi va yakunda aniq bitta zarba (punchline) bo‘ladi.

## Loyiha sozlamalari (avtomatik qo‘llanadi)
- **Soha va auditoriya:** Tech yangiliklar, dasturchi/ofis/talaba hayoti, AI vositalari, kundalik tanish holatlar (O‘zbek tilida, imlo `o‘`/`g‘` qat’iy)
- **Format va ovoz:** Remotion (`1080×1920`, `30fps`, `concurrency <= 2`), ovoz `scripts/master_reels_voice.py` orqali `-14 LUFS` ga keltiriladi
- **Doimiy qahramonlar / uslub:** Foydalanuvchi taqdim etgan `inputs/` rasmlari/klipari yoki `02-comic-art` / `07-flat-vector` uslubidagi bir xil vizual obrazlar
- **Hazil chegarasi:** O‘lim, kasallik, urush, birovning haqiqiy baxtsizligi, yoki begona haqiqiy odamning ustidan kulish TAQIQLANADI.

## Qachon mos, qachon emas
- **Mos:** Texnologiya yangiliklari, AI hazillari, ish/o‘qishdagi kundalik muammolar, kutilmagan burilishli qisqa voqealar.
- **Mos emas:** Jiddiy fojia, tibbiy/huquqiy nozik mavzular, yoki bir xil hazil sahnasini ikki marta takrorlash.
- Har safar yangi vaziyat va yangi zarba.

## Hikoya tartibi (7 qadam)
1. **0–3 soniya, hook kadri:** Birinchi kadrdanoq ichida nimadir sodir bo‘layotgan tasvir/harakat. **Ovozsiz ham** tushunarli bo‘lsin.
2. **Faktlar:** Asosiy harakatlanuvchi tasvir ustida tezkor bayon.
3. **Burilish (`"Lekin..."`):** Musiqa qisqa to‘xtaydi/pasayadi, qahramon yoki burilish tasviri aynan birinchi so‘zda paydo bo‘ladi.
4. **Isbot yoki `"qanday qilinadi"`:** Qisqa ko‘rsatish.
5. **Hammaning hayotiga tegadigan savol:** O‘sha tanish xotira rasmi bilan.
6. **Zarba (Punchline):** Savoldan keyin **taxminan `0.8` soniyalik alohida bo‘shliqda** (`24 frame` at 30fps), bir xil kameradan olingan 2-rasm bilan.
7. **Ulashish va obuna chaqiruvi:** Yakuniy kartochka (`s15_save_bookmark` / `s16_comment_cta`).

## Ko‘rinish va harakat (Remotion qoidalari)
- **Ekranda bitta matn qatori:** So‘zma-so‘z taglavha (`words`). Tepada qo‘shimcha sarlavha yo‘q.
- **Tasvir yakuniy kartochkagacha to‘xtamaydi:** Faqat matndan iborat statik slayd bo‘lmaydi (`linear` easing taqiqlanadi — faqat `spring` / `Easing`).
- Klip qisqa bo‘lsa, uni so‘zlarga mos tartibda uzluksiz takrorla (`<Loop>`).
- **Yaqinlashish (Zoom):** Muhim so‘zda taxminan 1 soniyada (`30 frame`) ~25% silliq harakat; sakrab yaqinlashma. Keskin yaqinlashish faqat **zarba** nuqtasida.

## Rasmlar va maxfiylik
- Ssenariy tasdiqlangach, foydalanuvchidan qisqa ro‘yxat bilan so‘ra: *qaysi so‘zda, nima ko‘rinadi, kim bor*. Zarba uchun bir xil rakursdagi **oldin va keyin** ikkita rasm kerak.
- Rasmlarni foydalanuvchi `inputs/` ga tashlaydi yoki tasdiqlaydi. Haqiqiy odamlarning, ayniqsa bolalarning rasmini roziliksiz ishlatma; begona yuz/raqamlar bo‘lsa xiralashtir.

## Ovoz ritmi
- Oddiy gaplar orasidagi pauza `0.15–0.20` soniya (`master_reels_voice.py` `interBeatMs: 165` bilan mos). **Zarbadan oldingi `0.8s` bo‘shliqni esa kesib tashlama!**
- SFX (`generate_minimal_sfx.js` yoki `real-sound` litsenziyali tovushlar) faqat ekranda voqea bo‘lganda va nutqdan ancha past.
- **Zarba tovushi videoda faqat bir marta.**

## Ish tartibi
1. Mavzuni ol, burilish va zarbani bitta gap bilan taklif qil.
2. Ssenariyni yoz va foydalanuvchiga ko‘rsat. Tasdiqni kut.
3. Kerakli rasmlar ro‘yxatini so‘ra (`inputs/`).
4. Ovoz `master_reels_voice.py` dan o‘tgach (`0.8s` zarba pauzasini saqlagan holda), `master_meta.json` so‘z vaqtlariga qarab kadrlarni joyla.
5. To‘liq `.mp4` renderdan oldin `--stills-only` kadrlarini `read_file` bilan tekshir va tasdiqlat.
