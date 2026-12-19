# Korekutā galereyasi

Kuratorlar qo'lda tanlagan suratlar galereyasi (1x.com g'oyasi asosida). Next.js 15, Prisma (SQLite), NextAuth, Tailwind 4, next-themes (yorug'/qorong'u).

## Ishga tushirish (Windows / VS Code)

```bash
npm install
npx prisma migrate dev --name init   # bazani va Prisma Client'ni yaratadi
npm run db:seed                      # admin, 3 kurator va 14 ta namunaviy surat
npm run dev
```

**Eski versiyadan yangilayotgan bo'lsangiz** (bazada ma'lumot bor): `npm install`, so'ng
`npx prisma migrate dev --name likes-awards-comments` (keyingi yangilanishda: `--name award-types`). Bu `Like` va `Comment` jadvallarini hamda `Photo.awardedAt` maydonini qo'shadi, mavjud ma'lumotlar saqlanadi.

http://localhost:3000 ochiladi.

Seeddan keyingi akkauntlar:

| Rol | Login | Parol |
|---|---|---|
| Admin | admin@korekuta.local | admin12345 |
| Kurator | kurator1@korekuta.local (2 va 3 ham bor) | kurator12345 |

Seed ishlatmasangiz, birinchi ro'yxatdan o'tgan odam avtomatik **admin** bo'ladi.

## Tillar (O'zbekcha, English, Русский)

Til chap paneldagi **UZ / EN / RU** tugmalari bilan almashadi va brauzerda cookie (`kk_lang`) sifatida saqlanadi. Standart til: **inglizcha**. Boshqa standart til kerak bo'lsa, `lib/i18n/core.ts` dagi `DEFAULT_LOCALE` ni o'zgartiring.

- Barcha matnlar `lib/i18n/dict.ts` faylida. Yangi matn qo'shsangiz uchala tilga ham yozing: `en` va `ru` `Dict` turiga bo'ysunadi, kalit yetishmasa `npm run typecheck` xato beradi.
- Server xabarlari (API xatolari) ham foydalanuvchi tilida qaytadi.
- Foydalanuvchilar yozgan matnlar (surat sarlavhasi, tavsif) tarjima qilinmaydi.

## 1x.com tuzilishi

- Chap panel (Gallery, Curation, About), yuqori o'ngda oddiy **Sign up / About / Log in** havolalari. Surat sahifasida panel yig'iladi, menyu belgisi ustiga kursor olib borilsa u ochiladi.
- `/`: kirmagan mehmonlar uchun bosh sahifa (GSAP + Lenis bilan parallax). Kirganlar `/gallery` ga o'tadi.
- `/gallery`: kurator galereyalari, **Awarded / Published / Exhibitions**, "Latest" menyusi (saralash va janrlar), **Flow / Thumbs**.
  - **Flow**da surat bosilsa o'z joyida silliq ochiladi (sarlavha, yoqtirish, mukofot, izohlar, muallifning boshqa suratlari). Eski sahifa ko'rinishi (`/photo/ID`) **Thumbs**da ochiladi.
- Yoqtirish, izohlar, mukofot turlari (gold / silver / bronze: `lib/constants.ts` va `dict.ts` dagi `award.*`). Mukofot belgisi faqat surat ochilganda ko'rinadi.
- `/search`, `/curation`, `/about`.

Hozircha **yo'q** (ataylab olib tashlangan): a'zolik narxlari va to'lov, Art Prints / Magazine / Tutorials, "Buy" tugmasi. Exhibitions bo'limi bo'sh.

### Demo suratlar

`npm run db:seed` demo suratlarni picsum.photos dan haqiqiy stok fotosuratlar sifatida yuklaydi (internet kerak, bo'lmasa chizilgan rasm qo'yadi). Eski demo suratlarni almashtirish uchun:

```bash
# Windows (PowerShell)
$env:RESEED_DEMO="1"; npm run db:seed
```

## Qanday ishlaydi

1. A'zo surat yuklaydi. Surat **kutilmoqda** holatida turadi (bir vaqtda 10 tagacha).
2. Kuratorlar `/curate` sahifasida suratlarni birma-bir ko'radi va **Nashr qilish** (Y) yoki **Rad etish** (N) ga ovoz beradi.
3. Biror tomon kerakli ovozlar soniga yetsa, surat avtomatik nashr qilinadi yoki rad etiladi. Ovozlar sonini admin `/admin?tab=settings` da o'zgartiradi (standart: 3).
4. Admin `/admin` da navbatni ko'radi, istalgan suratni nashr qilishi/o'chirishi va a'zolarga **Kurator** roli berishi mumkin.

O'z suratingizga ovoz bera olmaysiz. Kurator ovoz bergan surat uning navbatidan chiqib ketadi.

## Fayllar

- `lib/curation.ts` ovoz berish va holat o'zgarishi mantig'i
- `lib/storage.ts` suratlarni saqlash (2560 px JPEG + 960 px WebP, EXIF/GPS o'chiriladi)
- `components/gallery-grid.tsx` + `app/globals.css` (`.jgrid`) qatorlar bo'yicha tekis galereya
- `lib/i18n/` tarjima tizimi (`dict.ts` matnlar, `server.ts` va `client.tsx` ishlatish uchun)
- `lib/gallery.ts` + `lib/gallery-query.ts` galereya so'rovlari (tab, saralash, ko'rinish)
- `components/sidebar.tsx` chap panel, `components/lang-switch.tsx` til tugmalari
- `components/logo.tsx` Korekutā logotipi, `app/icon.svg` va boshqa ikonkalar

## Productionga chiqarishdan oldin

- `.env` dagi `NEXTAUTH_SECRET` ni almashtiring (`openssl rand -base64 32`) va `NEXTAUTH_URL` ga haqiqiy manzilni yozing.
- `UPLOAD_DIR` ni doimiy papkaga yo'naltiring (VPS'da masalan `/var/data/korekuta`). Vercel kabi fayl tizimi doimiy bo'lmagan hostingda surat saqlanmaydi, u yerda S3/R2 kerak bo'ladi.
- Baza endi Postgres (Neon). `.env` da `DATABASE_URL` (pooled) va `DIRECT_URL` (migratsiyalar uchun) ni to'ldiring.
- Seed admin parolini (`admin12345`) o'zgartiring.
- Yuklangan suratlar manzili (`/media/...`) taxmin qilib bo'lmaydigan, lekin yopiq emas. Kutilayotgan suratlar ham havola bilan ochiladi.
