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

## Laravel API-si

`backend-laravel/` Laravel 13 və PHP 8.3–8.5 üçündür. Sağlamlıq, auth və məhsul API-ləri, həmçinin sifariş yaratma və oxuma route-ları işləyir. `GET /api/orders` və `PATCH /api/orders/{id}/status` ADMIN rolu tələb edir; status ləğvə keçəndə stok bərpa olunur.

### Boş PostgreSQL bazası

Əmrləri repo kökündən icra edin. Bu yol yeni, boş baza yaradır və Laravel-in ilkin migrasiyalarını adi qaydada işlədir:

```sh
createdb mini_store_laravel
cd backend-laravel
composer install
cp .env.example .env
php artisan key:generate
```

`backend-laravel/.env` daxilində `DB_DATABASE=mini_store_laravel`, `DB_USERNAME` və lazım olduqda `DB_PASSWORD` təyin edin. Sonra `backend-laravel/` qovluğunda:

```sh
DB_USERNAME="$USER" php artisan migrate --force
DB_USERNAME="$USER" php artisan serve --host=127.0.0.1 --port=8001
```

### Mövcud Prisma bazasından keçid

Bu yolu əvvəl backup və ayrıca lokal surətdə sınaqdan keçirin. Orijinal bazaya bağlanan `.env` və ya əmrlərlə baseline/migrasiya işlətməyin. Backup addımlarını repo kökündən, `SOURCE_DB`-ni yoxlanmış lokal mənbə adı və `COPY_DB`-ni ayrıca boş surət adı kimi təyin edərək icra edin:

```sh
pg_dump -Fc -f /private/tmp/mini_store_prisma.dump "$SOURCE_DB"
createdb "$COPY_DB"
pg_restore -d "$COPY_DB" --no-owner --no-privileges /private/tmp/mini_store_prisma.dump
psql -d "$COPY_DB" -Atqc 'SELECT current_database()'
```

Sorğunun nəticəsinin `COPY_DB` olduğunu və cədvəl saylarının mənbəyə uyğun gəldiyini yoxlayın. Sonra `backend-laravel/` qovluğunda `.env`-də `DB_DATABASE`-i məhz surətə yönəldin və:

```sh
php artisan db:baseline-prisma
php artisan migrate:status
php artisan migrate --force
```

Baseline sxem fərqi taparsa, əmr dayanır; `migrate`-ə davam etməyin. Fərqi araşdırıb sxemi ayrıca surətdə uyğunlaşdırın, backup-ı saxlayın və baseline-ı yalnız surətdə yenidən yoxlayın. Baseline məlumat cədvəllərini və Prisma migrasiya tarixçəsini dəyişmir.

Bu kompüterdə Composer və Artisan üçün PHP 8.5 seçmək məqsədilə repo kökündə `export PATH="/opt/homebrew/opt/php@8.5/bin:$PATH"` işlədin. Laravel testləri `backend-laravel/phpunit.xml` konfiqurasiyası ilə yalnız `mini_store_laravel_test` bazasına bağlanır. `backend-laravel/` qovluğunda test: `DB_USERNAME="$USER" php artisan test`; Pint: `./vendor/bin/pint --test`. Eyni test bazasında Express/Laravel cavab müqayisəsi repo kökündən `TEST_DATABASE_URL="postgresql://$USER@127.0.0.1:5432/mini_store_laravel_test" node --import tsx backend-laravel/tests/compare.mjs` ilə aparılır.

Auth API üçün PHP `ext-scrypt` extension-ı tələb olunur (`pecl install scrypt`). `backend-laravel/.env` faylında Express ilə **eyni**, ən azı 32 baytlıq `JWT_SECRET` təyin edilməlidir. Qeydiyyat hələ Express-in oxuya bildiyi `scrypt-v1` hash formatında yazır; Laravel burada `POST /api/auth/register` və `POST /api/auth/login` route-larını dəstəkləyir. Auth uyğunluq sınağı repo kökündən `TEST_DATABASE_URL="postgresql://$USER@127.0.0.1:5432/mini_store_laravel_test" node --import tsx backend-laravel/tests/compare-auth.mjs` ilə aparılır. `api.auth` və `api.admin` middleware-ləri məhsul yazma route-larını qoruyur.

Laravel modeli Prisma-nın `Product` cədvəlini və `imageUrl`, `createdAt`, `updatedAt` sütun adlarını olduğu kimi istifadə edir. Laravel-in adi `products`, `image_url`, `created_at`, `updated_at` adları burada tətbiq edilmir. Qiymət `DECIMAL(12,2)` olaraq qalır və API-də iki onluqlu string-dir; tarix sütunları PostgreSQL `TIMESTAMP(3)` tipindədir.

Sifariş yaratma və stok sınağı: repo kökündən `TEST_DATABASE_URL="postgresql://$USER@127.0.0.1:5432/mini_store_laravel_test" node --import tsx backend-laravel/tests/parallel-orders.mjs`. Sifariş siyahısı və status dəyişməsini Express ilə müqayisə etmək üçün eyni əmrdə skript adını müvafiq olaraq `compare-order-lists.mjs` və ya `compare-order-status.mjs` seçin.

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
