---
name: design-mixer
description: Choose the visual style and scene-by-scene layout for a short video across the project's 10 animation styles (01-glow-sketch through 10-explainer-3d) and show the plan before rendering. Use once the script exists, or when mixing looks/templates across scenes. Har bir slaydga mos dizayn tanlash.
---

# Design Mixer (Flow Videos Edition)

Har bir sahna uchun beshta mustaqil tanlov bor: **uslub (`01–10`)**, **sahna shabloni (`template`)**, **fon naqshi (`backdropPattern`)**, **kadr kompozitsiyasi** va **o‘tish/harakat (`motion.preset`)**. Bu skill ularni ssenariy ma’nosiga qarab tanlaydi va to‘liq renderdan avval rejasini jadval ko‘rinishida ko‘rsatadi.

## Loyiha sozlamalari (avtomatik qo‘llanadi)
**Mavjud 10 ta o‘rnatilgan uslub ([src/dna/animation-styles.json](file:///d:/flow_videos/create_test/src/dna/animation-styles.json)):**
- `01-glow-sketch` (`dark`, `spotlight-grid`, `#38BDF8`) — texnologik eskiz va nurli vektor chiziqlar
- `02-comic-art` (`light`, `halftone`, `#EF4444`) — qalin komiks kontur, halftone va keskin soya (`snappy`)
- `03-lego-style` (`light`, `brick-studs`, `#DC2626`) — modulli konstruktor bloklari (`bouncy`, 2D/3D gibrid)
- `04-pixel-art` (`dark`, `scanlines`, `#22C55E`) — 8-bit CRT arkada panjarasi (`snappy`)
- `05-chalkboard` (`dark`, `chalk-dust`, `#FACC15`) — maktab doskasida oq/sariq bo‘r chiziqlari (dars, tushuntirish)
- `06-ps2-style` (`dark`, `wireframe`, `#F97316`) — retro konsol HUD burchaklari va kiber-tuman
- `07-flat-vector` (`light`, `clean`, `#2563EB`) — zamonaviy SaaS bento kartochkalari (`smooth`)
- `08-minimal-line` (`light`, `dots`, `#E14B32`) — iliq nuqtali qog‘oz, ingichka siyoh chiziqlar, serif urg‘u va bitta terakota qizil fokus *(default)*
- `09-cgi-motion` (`dark`, `spotlight`, `#F59E0B`) — to‘q studiya foni, shisha-kartochka va oltin-amber urg‘u
- `10-explainer-3d` (`light`, `isometric`, `#4F46E5`) — izometrik qatlamli studiya foni va hajmli soyalar (`bouncy`)

**Mavjud sahna shablonlari ([src/pipeline/reels/StyledScenes.tsx](file:///d:/flow_videos/create_test/src/pipeline/reels/StyledScenes.tsx)):**
- Universal shablonlar: `generic-headline`, `generic-contrast`, `generic-stat`
- Maxsus ritm shablonlari: `s01_shock_90` .. `s15_save_bookmark`, `s16_comment_cta`
- Doimiy narsalar: bir xil o‘zbekcha taglavha (`words` karaokesi), `1080×1920` UI xavfsiz zonasi, yagona `hero` urg‘u rangi.

## Qadamlar
1. **Ssenariyni mikro-sahnalarga bo‘l:** Har birida bitta fikr, Reels ritmida **1.8–2.5 soniya** (yoki 2–4 s uzunroq formatda). Ovoz tayyor bo‘lsa, `master_meta.json` dagi haqiqiy `segments` vaqtlaridan foydalan.
2. **Har sahnaning vazifasini nomla:** hook, savol, raqam/statistika, afsona va haqiqat, taqqoslash (`A vs B`), qadamlar, ro‘yxat, hikoya/iqtibos, isbot, saqlash/izoh chaqiruvi (`CTA`).
3. **Pastdagi jadval va 10 ta uslub ro‘yxati bo‘yicha shablon + vizual g‘oya tanla.**
4. **Rejani qisqa jadval qilib ko‘rsat:** `vaqt (s/kadr)`, `so‘zlar`, `shablon/dizayn`, `effekt`, `fon` va bir necha so‘z bilan **"nega"**. Shu xabarda bitta muqobil uslub yo‘nalishini ham taklif qil (masalan, asosiy `08-minimal-line` o‘rniga `05-chalkboard` yoki `01-glow-sketch`). Foydalanuvchi *"o‘zing hal qil"* demagan bo‘lsa, tasdiqni kut.
5. **Avval sinov kadrlar:** `--stills-only` bilan `cache/jobs/<job>/still_*.png` chiqarib ko‘r, tasdiqlangach to‘liq render (`StyledReelsWorkflow`) ga o‘t.

## Sahna vazifasiga mos shablon va dizayn jadvali
| Sahna vazifasi | Loyihadagi shablon / dizayn yo‘nalishi | Effekt g‘oyasi |
|---|---|---|
| Hook, keskin gap | `s01_shock_90` / `generic-headline` (`02-comic-art` yoki `08-minimal-line`) | Katta raqam/so‘z spring bilan tushadi |
| Savol, ziddiyat | `generic-headline` (`05-chalkboard` yoki `07-flat-vector`) | Tagiga chizish, urg‘uli so‘z ajralishi |
| Raqam, sana, foiz | `generic-stat` (`01-glow-sketch` yoki `08-minimal-line`) | `tabular-nums` hisoblagich / halqa |
| Afsona va haqiqat | `generic-contrast` | Qizil chizib tashlash → yashil/hero yechim |
| A yoki B taqqoslash | `generic-contrast` (ikki karta) | Chap vs o‘ng jonli muvozanat |
| Qadamlar, jarayon | `generic-headline` + qadam raqami (`10-explainer-3d` / `07-flat-vector`) | Bosqichma-bosqich ulanish chizig‘i |
| Ro‘yxat, maslahat | `StyledCardBox` kartalar dastasi | Staggered 2–3 kadrlik kirish |
| Hikoya, his | `generic-headline` (kam matnli sokin kadr) | Chiziqli urg‘u + sekin kamera siljishi |
| Saqlash / Chaqiruv (CTA) | `s15_save_bookmark` -> `s16_comment_cta` | Bookmark belgisi + izoh kartochkasi |

## Yaxshi aralashma qoidalari
- **Bitta "uy" uslubi** videoning kamida yarmini (yoki asosiy `styleId` sifatida hammasini) ko‘taradi: u ochadi va yopadi. Qolgan urg‘ular/shablonlar mehmon.
- Agar uslub yoki kontrastni (`dark` <-> `light`) aralashtirsang, uni faqat **ma’no burilganda** almashtir (muammo → yechim, afsona → haqiqat): 30 soniyada ko‘pi bilan ~3 ta burilish, 60 soniyada 4–5 ta. Har sahnada sakrama.
- **Almashganda nimadir davom etsin:** taglavha (`words`) uslubi, urg‘u rangi (`hero`) yoki o‘tish ritmi butun videoda yagona bo‘lsin.
- **Qorong‘idan yorug‘ga (yoki sokindan kontrastga) o‘tish** tomoshabinni uyg‘otadi — eng muhim burilishga saqla.
- **Bir effekt ketma-ket ikki marta emas** va videoda ko‘pi bilan 2–3 marta takrorlanadi.
- **Bir vaqtda bitta band narsa:** fon harakatli bo‘lsa (`scanlines`, `spotlight`), oldingi matn va ikonka sodda tursin.
- **Anti-brend qoidasi:** Mashhur brend uslubidan ilhomlangan dizaynni o‘sha kompaniya haqidagi videoda ishlatma; begona logotip va himoyalangan personajlarni umuman ishlatma.
- Bitta uslub (`styleId`) butun ssenariyga mukammal tushsa, majburlab aralashtirma.
