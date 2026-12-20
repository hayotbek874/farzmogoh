# FarmOgoh

**Zakovat-xakaton 2026 · Urganch**

FarmOgoh bir kishi uchun tanlangan dorilardagi takroriy faol moddalarni topadi va ikki flakonning teng hajmidagi ibuprofen miqdorini solishtiradi. Mobil sahifa va dorixona kassasi bir xil katalog va hisoblash modulidan foydalanadi.

[![FarmOgoh bosh sahifasi](docs/mobile.png)](docs/mobile.png)

[Telefon ko‘rinishi](docs/phone.png) · [Kassa namoyishi](docs/demo.mp4) · [Kassa ekrani](docs/kassa.png) · [Flakonlar](docs/flakonlar.png)

## Ishga tushirish

ZIP faylni to‘liq oching. Node.js 20 yoki yangiroq versiyasida loyiha papkasidan **`npm run dev`** buyrug‘ini bajaring. Brauzerda `http://127.0.0.1:5173/` manzilini oching. Alohida `npm install` kerak emas. Server faqat shu kompyuterdan ulanishni qabul qiladi. Uni to‘xtatish uchun `Ctrl+C` bosing.

**`index.html`** faylini bevosita ochganda dorilarni qo‘lda tanlash ishlaydi. Skaner va oflayn kesh uchun mahalliy server yoki HTTPS kerak. **`kassa.html`** kassa rejimini ochadi. Sahifani yangilash bilan tanlovlar boshlang‘ich holatga qaytadi.

## Dorilarim

1. **Namunani sinash** tugmasi ikkita mahsulot bilan takroriy faol moddani ko‘rsatadi. Ro‘yxatni tozalab, **+** orqali boshqa dorilarni tanlang. Faqat bitta kishining dorilarini kiriting.
2. **Qadoqni skanerlash** orqali bitta qadoqni suratga oling yoki rasm tanlang. Yorliqdagi nom, shakl va miqdor aynan mos bo‘lsagina tanlovni tasdiqlang. Noaniq qadoq uchun boshqa dori tanlamang.
3. **Flakonlar** bo‘limida ikkala yorliqni alohida tanlang yoki **Namuna** ni bosing. Skaner nom va konsentratsiyani birgalikda tekshiradi. Noma’lum flakon bo‘lsa, natija hisoblanmaydi.
4. **Dori bazasi** orqali faol moddalar va manbalarni ko‘ring. Tashqi havolalar internet talab qiladi.

## Skaner va oflayn ishlash

Skaner [Tesseract.js](https://github.com/naptha/tesseract.js) yordamida rasm matnini qurilmaning o‘zida o‘qiydi. Lotin va kirill matni uchun inglizcha hamda ruscha modellar ishlatiladi. MedGemma va tashqi AI xizmati ulanmagan.

Nom va miqdor bir kadrda ko‘rinsin. Katalogda qadoq tavsifida mg yoki mg/ml ko‘rsatilgan bo‘lsa, skaner shu miqdorni ham o‘qishi kerak. Dori shakli, hajmi yoki dona soni bo‘yicha farq aniqlansa, moslik taklif qilinmaydi. Ayrim yozuvlar o‘qilmasligi yoki xato tanilishi mumkin. Hisoblashda faqat foydalanuvchi tasdiqlagan katalog yozuvidagi ma’lumotlar ishlatiladi.

Ilova rasm va tanlangan dorilarni serverga yubormaydi. Brauzer dastur fayllari va OCR resurslarini saqlaydi (taxminan 11 MB). **Ilovani o‘rnatish** tugmasi orqali holatni ko‘ring. Qo‘llab-quvvatlanadigan telefonlarda HTTPS manzilini brauzer menyusidan bosh ekranga qo‘shish mumkin. Qurilma keshni tozalasa, saytni qayta yuklang.

Yangilanishdan keyin eski versiya ko‘rinsa, internetga ulangan holda saytni ochib, fayllar yuklanishini kuting. Keyin FarmOgoh ochilgan barcha oynalarni, shu jumladan o‘rnatilgan ilovani yoping. Bir necha soniyadan keyin qayta oching. Bu jarayonda joriy tanlovlar tozalanadi.

## Kassa rejimi

Yuqoridagi **Kassa** havolasini bosing. Mobil ro‘yxat va kassa savati alohida ishlaydi. Bosh sahifaga qaytish uchun FarmOgoh belgisini bosing.

1. **Kassa** ochilganda Teraflyu Extra va Sitramon P savatda turadi. Umumiy faol modda ajratib ko‘rsatiladi.
2. **Yo‘q, ajratish** tugmasini bosing. Endi ikki kishining mahsulotlari alohida tekshiriladi. **Bir kishiga birlashtirish** bilan avvalgi holatga qayting.
3. **Flakonlar** bo‘limida avvalgi va yangi mahsulotni qo‘lda tanlang. O‘rtadagi **⇄** tugmasi ularning o‘rnini almashtiradi. Mahsulot aniqlanmagan bo‘lsa, **Noma’lum**ni tanlang. Dastur nisbatni hisoblamaydi.
4. **Dori bazasi** bo‘limida dori nomi, faol modda yoki namuna kodini qidiring. Mahsulotni bossangiz, tarkib va manba ochiladi.

Kassada `/` qidiruvga o‘tadi, `Esc` yozuvni tozalaydi. Masalan, `200 mg ibuprofen` yoki `ибупрофен 200 мг` deb qidiring. Qidiruv qadoq tavsifidagi son va birlikni birga tekshiradi. Yagona natija topilsa, Enter tafsilotlarni ochadi. Dorini qo‘shish uchun `+` tugmasini bosing.

`F01` dan `F09` gacha aniq kodni yozib Enter bossangiz, mahsulot to‘g‘ridan to‘g‘ri savatga qo‘shiladi. `F00` noma’lum qadoqni bildiradi. Har bir noma’lum qadoq alohida qatorga tushadi. Kompyuterda uzun savat ichidagi ro‘yxatni alohida aylantirish mumkin. Telefonda **Savat** tugmasi orqali tekshiruv natijasiga o‘ting.

Katalogdan qo‘shilgan dori avval 1-kishiga biriktiriladi. Savatdagi dori nomini bosib, o‘sha oynadan yana bir quti qo‘shsangiz, oluvchi o‘zgarmaydi.

## Demo chegaralari

> FarmOgoh o‘quv prototipi. U qabul qilingan dozani aniqlamaydi, dori miqdorini tavsiya qilmaydi va dorilarni birga qabul qilish xavfsizligini tasdiqlamaydi.

- Katalogda 9 ta mahsulot bor. F01–F09 namuna kodlari, F00 esa kassadagi noma’lum qadoq. Haqiqiy kassa va shtrix-kod tizimlari ulanmagan. Skaner faqat demo katalogidan moslik izlaydi.
- Flakonlar bo‘limi ikkita yorliqni solishtiradi. Dastur har bir yorliqdagi mg miqdorini ml hajmiga bo‘ladi va yangi konsentratsiyaning avvalgisiga nisbatini topadi. 5 ml faqat yorliqlardagi taqqoslash hajmi.
- Manbalar [Ibufen](https://polpharma.uz/drugs/%D0%B8%D0%B1%D1%83%D1%84%D0%B5%D0%BD-2/?lang=uz) va [Ibufen Forte](https://polpharma.uz/drugs/%D0%B8%D0%B1%D1%83%D1%84%D0%B5%D0%BD-%D1%84%D0%BE%D1%80%D1%82%D0%B5/?lang=uz) yo‘riqnomalarida hamda [katalogdagi](src/catalog.js) `sourceUrl` maydonlarida berilgan. Qadoq tasvirlari shartli.

## Kod bilan ishlash

Brauzerda ishlatish uchun qo‘shimcha paketlar kerak emas. Quyidagi buyruqlar uchun Node.js 20 yoki yangiroq versiyasi kerak. Ularni loyiha papkasida bajaring.

| Buyruq | Natija |
| --- | --- |
| `npm run dev` | Mahalliy serverni `http://127.0.0.1:5173/` manzilida ishga tushiradi. To‘xtatish uchun `Ctrl+C` bosing. |
| `npm test` | Savat, qidiruv, katalog, konsentratsiya hisobi, yorliq matnini tanish qoidalari va oflayn keshni tekshiradi. |
| `npm run build` | `dist/site/` sayt nusxasini hamda kassaning ikkita mustaqil HTML faylini yaratadi. |

Mustaqil `dist/index.html` kassa bilan, `dist/FarmOgoh-Checkpoint.html` esa flakonlar taqqoslovi bilan ochiladi. Ularni bitta fayl sifatida alohida kompyuterga ko‘chirish mumkin. Mobil saytga `dist/site/` papkasi to‘liq kerak. Nashrni yangilashda `sw.js` ichida kesh versiyasini oshiring. `dist/` Git tarkibiga kirmaydi.

Sinovlarda 36 ta juftlik bir kishi uchun, ikki kishiga ajratilgan holatda va noma’lum qadoq bilan tekshiriladi. Bir xil mahsulotdan ikki quti olingan yana 9 ta holat bilan jami 117 ta savat sinovi bajariladi. Flakonlar uchun uchta tanlovning 9 ta kombinatsiyasi tekshiriladi.

Alohida test har bir kishining savatida 9 ta mahsulotdan qaysilari borligini tekshiradi. Har bir kishi uchun 512 xil tanlov, ikkala kishi uchun jami 262 144 ta taqsimot mavjud. Dastur topgan takrorlar sinovdagi mustaqil jadval bilan solishtiriladi. Bu sinovlar dastur mantiqini tekshiradi, klinik samaradorlikni baholamaydi.

### Fayllar

| Yo‘l | Vazifasi |
| --- | --- |
| [index.html](index.html) | Mobil va kompyuter uchun bosh sahifa |
| [kassa.html](kassa.html) | Dorixona kassasi |
| [src/mobile.js](src/mobile.js) | Mobil tanlovlar, taqqoslash va tasdiqlash |
| [src/scanner.js](src/scanner.js) | Rasmni qurilmada o‘qish |
| [src/labels.js](src/labels.js) | Yorliq matnini katalog bilan solishtirish |
| [sw.js](sw.js) | Saytning oflayn nusxasi |
| [src/app.js](src/app.js) | Ekrandagi amallar, savat va flakonlar |
| [src/catalog.js](src/catalog.js) | Mahsulotlar, faol moddalar, qidiruvdagi muqobil nomlar va manbalar |
| [src/check.js](src/check.js) | Solishtirish, qidiruv va guruhlash |
| [src/styles.css](src/styles.css) | Kompyuter va telefon uchun sahifa ko‘rinishi |
| [tests](tests) | Node.js orqali bajariladigan testlar |
| [scripts](scripts) | Mahalliy server va mustaqil HTML yig‘ish |

Ilovada [Manrope shrifti](assets/Manrope-LICENSE.txt), [Lucide belgilari](assets/Lucide-LICENSE.txt) va [Tesseract OCR fayllari](assets/ocr/NOTICE.txt) ishlatilgan.
