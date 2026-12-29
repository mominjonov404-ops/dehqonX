# DehqonX MVP v3

Bu paket DehqonX'ning birinchi ishlaydigan versiyasi: ro'yxatdan o'tish, kirish, xizmatlar katalogi, buyurtma berish, buyurtma holatini boshqarish va admin panel.

## Nima bor

- Ro'yxatdan o'tish va kirish (fermer yoki xizmat ko'rsatuvchi)
- Xizmatlar katalogi va qidiruv (faqat admin tasdiqlagan xizmatlar ko'rinadi)
- Xizmat e'lon qilish (xizmat ko'rsatuvchi uchun)
- Buyurtma berish va holat oqimi: Yangi, Tasdiqlangan, Jarayonda, Bajarilgan, Bekor qilingan. Har bir o'zgarish tarixga yoziladi.
- Admin panel: statistika, xizmatlarni tasdiqlash, foydalanuvchilarni bloklash

## v2 yangiliklari

- Xizmat e'lonlariga rasm yuklash (JPG, PNG, WEBP, 3 MB gacha)
- Xizmat tafsilot sahifasi: kategoriya, hudud, narx birligi, e'lon sanasi, ijrochi reytingi
- GSAP animatsiyalari: sarlavha so'zlari, kartalar va sahifa elementlari harakati. "Kamroq harakat" sozlamasi yoqilgan bo'lsa o'chadi.

## v3 yangiliklari

- Telefon, planshet va kompyuterga moslashgan dizayn. Sahifa yon tomonga siljimaydi.
- Katalog Uzum Market uslubida: telefonda 2 ustun, kompyuterda 4 ustun. Narx va nom aniq ko'rinadi.
- Viloyat tanlagich: ixcham ro'yxat, qidirish bilan.
- Admin: "Sayt sozlamalari" sahifasi.
  - Pullik xizmat yoqish/o'chirish, oylik narx, bepul e'lonlar soni, qo'shimcha e'lon narxi
  - Aloqa ma'lumotlari (telefon, email, manzil, Telegram). Saytning pastki qismida va "Aloqa" sahifasida chiqadi.
  - Foydalanish shartlari va Maxfiylik siyosati matnlari
- Admin panelda barcha xizmatlarni yoqish yoki o'chirish mumkin.
- "Foydalanish shartlari", "Maxfiylik siyosati", "Aloqa" sahifalari ishlaydi. Matn kiritilmagan bo'lsa, "hali joylanmagan" deb ko'rsatiladi.

Eslatma: pullik xizmat sozlamalari saqlanadi va boshqariladi. Haqiqiy to'lov tekshiruvi (cheklash) keyingi bosqichda qo'shiladi.

## Nima yo'q (keyingi bosqich)

- Baholash (reviews) va shikoyatlar ekrani
- Profil sozlamalari sahifasi
- Xarita, Telegram bildirishnomalari, fayl yuklash
- Haqiqiy tumanlar ro'yxati (hozir har viloyatda "Umumiy hudud" bor)
- "Biz haqimizda", "Aloqa", "Shartlar", "Maxfiylik" sahifalari

## O'rnatish

1. Papka ichidagi fayllarni tekshirib, `.env.example` dan nusxa olib `.env` deb nomlang.
2. `.env` ichiga `SUPABASE_SERVICE_ROLE_KEY` (Supabase: Settings → API → service_role), `DATABASE_URL`, `DIRECT_URL` (Supabase'dan), `SESSION_SECRET` (32+ tasodifiy belgi), `ADMIN_EMAIL`, `ADMIN_PASSWORD` (kamida 12 belgi) ni yozing.
3. Buyruqlar:
   ```
   npm ci
   npx prisma generate
   npm run db:seed
   npm run db:create-admin
   npm run dev
   ```
4. Brauzerda `http://localhost:3000` oching.

## Sinov tartibi

1. Ro'yxatdan o'ting: bir hisob fermer, bir hisob xizmat ko'rsatuvchi.
2. Xizmat ko'rsatuvchi hisobida "Xizmat qo'shish" orqali xizmat e'lon qiling.
3. Admin hisobida "Admin" bo'limiga kirib xizmatni tasdiqlang.
4. Fermer hisobida katalogda xizmatni toping va buyurtma yuboring.
5. Xizmat ko'rsatuvchi hisobida buyurtmani tasdiqlang, keyin boshlang va yakunlang.

## Deploy (Render)

`render.yaml` tayyor. Render'da Blueprint orqali ulang va Environment bo'limida `DATABASE_URL`, `DIRECT_URL`, `NEXT_PUBLIC_APP_URL` ni kiriting. Birinchi deploydan keyin `db:seed` va `db:create-admin` ni Render Shell orqali bir marta ishga tushiring.

## Ma'lum cheklovlar

- Rate limit xotirada ishlaydi. Bir nechta server bo'lsa Redis kerak.
- Bu paket hali avtomatik test qilinmagan. Birinchi ishga tushirishda xato chiqsa, xabarni yuboring.
- Sxema Supabase'dagi `dehqonx` sxemasiga bog'langan. Sxemani `prisma migrate` bilan o'zgartirmang.

## v6 o'zgarishlar
- "Biz haqimizda" sahifasi (admin sozlamalarida matn kiritiladi).
- Fermer bajarilgan buyurtmaga bir marta baho beradi; ijrochi reytingi avtomatik yangilanadi.
- Buyurtma yoki xizmat bo'yicha shikoyat yuborish; admin paneldan ko'rib chiqib holatini o'zgartiradi.
