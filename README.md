# Mini onlayn mağaza

Bu layihəni kiçik onlayn mağaza kimi hazırlamışam. İstifadəçi məhsullara baxa, hesab aça, səbətə məhsul əlavə edə, sifariş verə və öz sifarişlərini izləyə bilir. Admin isə məhsulları və sifarişləri idarə edir.

## Nələr var?

- Kataloqda axtarış, kateqoriya və qiymət aralığı filtri, qiymətə görə sıralama və səhifələmə var.
- Sifariş verəndə məhsulun stoku yoxlanır. Yekun qiyməti brauzerdən götürmürəm, serverdəki cari qiymətlə hesablayıram.
- İstifadəçi yalnız öz sifarişlərini görür. Admin məhsul əlavə edə, dəyişə və silə, sifariş statusunu yeniləyə bilir. Sifariş ləğv ediləndə stok geri qaytarılır.
- Admin panelində məhsul və sifariş sayı, çatdırılmış sifarişlərin məbləği və son 7 günün sifariş qrafiki var.
- Açıq və qaranlıq rejim arasında keçid etmək olur. Seçim brauzerdə yadda qalır.

Frontend üçün React, TypeScript, Vite və Tailwind CSS istifadə etmişəm. Səhifələr və API məlumatları üçün TanStack Router və Query, formalar üçün TanStack Form və Zod, admin cədvəlləri üçün TanStack Table, sessiya və səbət üçün Zustand işlədirəm. Backend Express və TypeScript ilə yazılıb. Məlumatlar PostgreSQL-dədir, bazaya Prisma ilə qoşuluram. Giriş JWT ilə işləyir.

## Öz kompüterimdə necə işə salıram?

Node.js 22.13+ (22.x) və ya 24+, npm və PostgreSQL 13+ lazımdır. Repo kökündə:

```sh
npm ci
cp backend/.env.example backend/.env
```

`JWT_SECRET` üçün açarı belə yaradıram:

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Baza cədvəllərini yaratmaq üçün:

```sh
npm run db:migrate -w backend
```

Backend və frontend-i iki ayrı terminalda başladıram:

```sh
npm run dev -w backend
```

```sh
npm run dev -w frontend
```

Sayt `http://localhost:5173`, backend isə `http://127.0.0.1:3000` ünvanında açılır. Backend portunu dəyişsəm, frontend-i `API_PROXY_TARGET=http://127.0.0.1:<port> npm run dev -w frontend` ilə başladıram.

### Admin hesabı

Admin hesabını qeydiyyat səhifəsindən yaratmıram. `backend/.env` faylına `ADMIN_EMAIL` və ən azı 8 simvolluq `ADMIN_PASSWORD` yazıb bu komandanı işlədirəm:

```sh
npm run admin:create -w backend
```

## Canlı versiya

- Frontend: [mini-online-market.netlify.app](https://mini-online-market.netlify.app) — Netlify.
- Backend: [mini-online-shop.onrender.com](https://mini-online-shop.onrender.com) — Render.
- Swagger UI: [mini-online-shop.onrender.com/api/docs](https://mini-online-shop.onrender.com/api/docs) — API sənədləri.
- Baza: Neon PostgreSQL.

Render-də build komandası `npm ci --include=dev && npm run db:migrate -w backend`, start komandası `npm run start -w backend`-dir. Render mühitində `DATABASE_URL`, `JWT_SECRET` və `FRONTEND_ORIGIN` saxlayıram. Netlify-də `VITE_API_BASE_URL` backend ünvanını göstərir.

## API

- Giriş: `POST /api/auth/register`, `POST /api/auth/login`
- Məhsullar: `GET /api/products`, `GET /api/products/:id`; admin üçün `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id`
- Sifarişlər: `POST /api/orders`, `GET /api/orders/my`; admin üçün `GET /api/orders`, `PATCH /api/orders/:id/status`
- Statistika: admin üçün `GET /api/admin/statistics`
- Backend yoxlaması: `GET /api/health`

Admin API-ləri `ADMIN` rolu və `Authorization: Bearer <token>` istəyir. Kataloq API-sində `q`, `category`, `minPrice`, `maxPrice`, `page`, `pageSize`, `sortBy` və `sortOrder` parametrləri var. API-ni yerli [Swagger UI](http://127.0.0.1:3000/api/docs) ilə yoxlaya bilirəm. OpenAPI faylı [backend/openapi.yaml](backend/openapi.yaml)-dır.

## API integration testləri

Ayrıca lokal PostgreSQL bazası yaradıb ona miqrasiyaları tətbiq edirəm:

```sh
createdb mini_store_test
DATABASE_URL=postgresql://$USER@127.0.0.1:5432/mini_store_test npm run db:migrate -w backend
TEST_DATABASE_URL=postgresql://$USER@127.0.0.1:5432/mini_store_test npm run test:integration -w backend
```

Komanda yalnız `TEST_DATABASE_URL` ilə göstərilmiş, adı `_test` ilə bitən lokal bazada işləyir. `backend/.env` və gündəlik `mini_store` bazası testlərdə istifadə olunmur.

## Hələ əlavə etmədiklərim

Bu versiyada Docker ilə işə salma və şəkil faylı yükləmə yoxdur. Məhsul şəkli link kimi əlavə olunur.

## Yoxlama komandaları

```sh
npm run lint
npm run format:check
npm run typecheck
npm run build -w frontend
```

Layihə üzərində 25–30 noyabr 2026 tarixlərində işləmişəm. İş saatlarını ayrıca ölçməmişəm.
