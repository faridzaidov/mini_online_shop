# Mini onlayn mağaza

Məhsul kataloqu, səbət və sifariş axını olan veb tətbiq. İstifadəçi məhsullara baxa, qeydiyyatdan keçə, sifariş verə və öz sifarişlərini izləyə bilir. Admin məhsulları idarə edir və sifariş statuslarını dəyişir.

## Texnologiyalar və seçim səbəbi

| Hissə                         | Texnologiyalar                                                | Səbəb                                                                                   |
| ----------------------------- | ------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Frontend                      | React, Vite, TypeScript (`strict`), Tailwind CSS              | Komponent əsaslı və responsive interfeys.                                               |
| Routing və server məlumatları | TanStack Router, TanStack Query                               | URL-də tipli kataloq filtrləri, qorunan marşrutlar, keş və yenilənmə.                   |
| Formlar və admin cədvəlləri   | TanStack Form, Zod, TanStack Table                            | Forma validasiyası və serverdə səhifələnən cədvəllər.                                   |
| Sessiya və səbət              | Zustand, `localStorage`                                       | Səhifə yenilənəndə səbətin və sessiyanın saxlanması.                                    |
| Backend                       | Node.js, Express, TypeScript                                  | Frontend və API-də eyni dil; sadə REST marşrutları və aydın controller/service bölgüsü. |
| Verilənlər bazası və giriş    | PostgreSQL, Prisma, JWT (`jose`), Node.js `crypto` (`scrypt`) | Relasiyalı sifariş məlumatları, migrasiyalar və rol əsaslı giriş.                       |

## Lokal işə salma

**Tələblər:** Node.js 22.13+ (22.x) və ya 24+, npm, PostgreSQL 13+.

1. Repo kökündə asılılıqları quraşdırın və mühit faylını yaradın:

   ```sh
   npm ci
   cp backend/.env.example backend/.env
   ```

2. PostgreSQL-də boş `mini_store` bazası və ona giriş hüququ olan istifadəçi yaradın. `backend/.env` faylındakı `DATABASE_URL` dəyərini öz bağlantınıza uyğunlaşdırın. `JWT_SECRET` üçün ən azı 32 baytlıq təsadüfi açar yaradın:

   ```sh
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```

   Çıxan dəyəri `backend/.env` faylında `JWT_SECRET` kimi yazın. `.env` faylını repoya əlavə etməyin.

3. Migrasiyaları tətbiq edin:

   ```sh
   npm run db:migrate -w backend
   ```

   Boş bazada kataloq boş olacaq. Admin hesabı yaratdıqdan sonra məhsulları admin panelindən əlavə edin.

4. İki ayrı terminalda backend və frontend-i başladın:

   ```sh
   npm run dev -w backend
   ```

   ```sh
   npm run dev -w frontend
   ```

5. `http://localhost:5173` ünvanını açın. Backend standart olaraq `http://127.0.0.1:3000` ünvanındadır; `GET /api/health` uğurlu halda `{"status":"ok"}` qaytarır. Backend portunu dəyişsəniz, frontend-i `API_PROXY_TARGET=http://127.0.0.1:<port> npm run dev -w frontend` ilə başladın.

### Admin hesabı

Admin qeydiyyatı açıq deyil. Migrasiyadan sonra `backend/.env` faylına `ADMIN_EMAIL` və ən azı 8 simvolluq `ADMIN_PASSWORD` əlavə edin. İstəyə görə `ADMIN_NAME` də təyin edə bilərsiniz. Sonra repo kökündə işlədin:

```sh
npm run admin:create -w backend
```

Admin həmin email və şifrə ilə `/login` səhifəsindən daxil olub `/admin` panelinə keçə bilər. Hesab yaradıldıqdan sonra `ADMIN_PASSWORD` dəyərini lokal `.env` faylından silin. Eyni email ilə ikinci hesab yaradılmır.

## Canlı yerləşdirmə

- Frontend: [mini-online-market.netlify.app](https://mini-online-market.netlify.app) — Netlify, `netlify.toml` üzrə `npm run build -w frontend` ilə yığılır.
- Backend: [mini-online-shop.onrender.com](https://mini-online-shop.onrender.com) — Render Web Service. Build komandası `npm ci --include=dev && npm run db:migrate -w backend`, start komandası `npm run start -w backend`-dir. [Health endpointi](https://mini-online-shop.onrender.com/api/health) `{"status":"ok"}` qaytarır.
- Verilənlər bazası: Neon PostgreSQL. Render-də `DATABASE_URL`, `JWT_SECRET` və `FRONTEND_ORIGIN`; Netlify-də `VITE_API_BASE_URL` mühit dəyişənləri təyin olunur. Məxfi dəyərlər repoda saxlanmır.

Frontend API sorğularını Render-ə göndərir, backend isə Neon bazası ilə işləyir. Deploy zamanı migrasiyalar tətbiq olunur; mövcud məhsullar yeni deploy zamanı yenidən yaradılmır.

## API sənədləşdirməsi

Backend işə düşəndə Swagger UI lokalda `http://127.0.0.1:3000/api/docs`, deploy-dan sonra isə `https://mini-online-shop.onrender.com/api/docs` ünvanında açılır. OpenAPI sənədi `/api/openapi.json` endpointində və [backend/openapi.yaml](backend/openapi.yaml) faylında mövcuddur. Swagger UI-də qorunan endpointləri yoxlamaq üçün əvvəlcə login edin, sonra alınan tokeni **Authorize** bölməsinə daxil edin; admin əməliyyatları `ADMIN` rolu tələb edir.

## Əsas funksiyalar və API

- Kataloqda ada görə gecikdirilmiş axtarış, kateqoriya filtri, minimum/maksimum qiymət filtri, qiymətə görə sıralama və səhifələmə var. Məhsul detalında stok həddinə uyğun miqdar seçilir.
- Səbət istifadəçi üzrə brauzerdə saxlanır. Sifariş yaradılarkən stok yoxlanır, qiymət serverdə hesablanır və stok azaldılır.
- İstifadəçi öz sifarişlərini görür. Admin məhsul əlavə edir, redaktə edir, silir və sifarişləri statusa görə süzüb statuslarını dəyişir. Ləğv edilən sifarişin mövcud məhsulları stoka qaytarılır.
- Giriş tələb edən və admin səhifələri marşrut səviyyəsində qorunur. Mövcud olmayan səhifə üçün 404 görünüşü var.
- Mağaza və admin panelində açıq/qaranlıq rejim dəyişdirilir; seçim brauzerdə yadda saxlanır.

| Sahə       | Endpointlər                                                                                                                    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Giriş      | `POST /api/auth/register`, `POST /api/auth/login`                                                                              |
| Məhsullar  | `GET /api/products`, `GET /api/products/:id`; admin: `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id` |
| Sifarişlər | `POST /api/orders`, `GET /api/orders/my`; admin: `GET /api/orders`, `PATCH /api/orders/:id/status`                             |

Admin endpointləri `ADMIN` rolu və `Authorization: Bearer <token>` tələb edir. Adi istifadəçiyə `403` qaytarılır. Məhsul siyahısı `q`, `category`, `minPrice`, `maxPrice`, `page`, `pageSize`, `sortBy` (`name`, `price`, `stock`, `category`, `createdAt`) və `sortOrder` parametrlərini qəbul edir. Qiymət sərhədləri nəticəyə daxildir. Admin sifariş siyahısında `status`, `page`, `pageSize`, `sortBy` (`createdAt`, `totalPrice`, `status`) və `sortOrder` istifadə olunur. Məbləğlər API cavablarında iki onluq rəqəmli string kimi verilir.

## Yerinə yetirilməyən hissələr və səbəbi

PDF-dəki əsas funksional tələblər üzrə kodda açıq qalan bənd müəyyən edilmədi. Bonus olaraq qiymət aralığı filtri və yadda saxlanan dark mode hazırlanıb. Avtomatlaşdırılmış backend və frontend testləri, Docker ilə işə salma, şəkil faylı yükləmə və statistika səhifəsi hazırlanmayıb; ayrılmış vaxtda əsas istifadəçi və admin axınlarına üstünlük verilib. Repoda daimi E2E test dəsti yoxdur.

## İşə sərf olunan təxmini vaxt

Git tarixçəsində iş **25–30 noyabr 2026** tarixlərini əhatə edir: təxminən **6 təqvim günü**. Aktiv iş saatları ayrıca qeydə alınmayıb; bu rəqəm saat hesabı deyil.

## Kod yoxlamaları

Repo kökündə aşağıdakı komandalar işləyir:

```sh
npm run lint
npm run format:check
npm run typecheck
npm run build -w frontend
```

Əlavə olaraq `npm run lint:fix` və `npm run format` düzəliş tətbiq edir. Husky `pre-commit` zamanı lint-staged, `commit-msg` zamanı commitlint, `pre-push` zamanı typecheck və mövcud test skriptlərini işlədir.
