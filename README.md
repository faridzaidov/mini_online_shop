# Mini mağaza

`frontend/` React, Vite və TypeScript, `backend/` isə Express və TypeScript workspace-idir.

## Lokal işə salma

Node.js 22.13+ (22.x seriyası) və ya 24+, həmçinin npm lazımdır. Repo kökündə asılılıqları quraşdırın:

```sh
npm ci
```

Frontend və backend-i ayrı terminallarda, repo kökündən başladın:

```sh
npm run dev -w frontend
```

```sh
npm run dev -w backend
```

Frontend standart olaraq `http://localhost:5173` ünvanında açılır. Backend üçün standart port `3000`-dir. Portu dəyişmək üçün `backend/.env.example` faylını `backend/.env` kimi kopyalayıb `PORT` dəyərini yeniləyin.

Kataloq `/` ünvanında açılır. Vite `/api` sorğularını standart olaraq `http://127.0.0.1:3000` ünvanına yönləndirir. Backend başqa portda işləyirsə, frontend-i, məsələn, `API_PROXY_TARGET=http://127.0.0.1:3001 npm run dev -w frontend` ilə başladın.

```sh
curl -i http://127.0.0.1:3000/api/health
```

Gözlənilən cavab HTTP `200` və `{"status":"ok"}`-dur.

## Lokal PostgreSQL bazası

PostgreSQL 13 və ya daha yeni versiyada lokal inkişaf bazası yaradın. `backend/.env.example` faylını `backend/.env` kimi kopyalayın və `DATABASE_URL` dəyərini lokal bazaya uyğun yeniləyin.

Repo kökündən bu ardıcıllıqla işlədin:

```sh
npm run db:generate -w backend
npm run db:migrate -w backend
npm run db:seed -w backend
```

`db:generate` Prisma Client-i yaradır və `npm ci` zamanı avtomatik işləyir. `db:migrate` mövcud migrasiyaları tətbiq edir. `db:seed` nümunə məhsulları sabit identifikatorlarla əlavə edir və mövcud sətrləri qoruyur.

## Məhsul API-si

`GET /api/products` aşağıdakı istəyə bağlı sorğu parametrlərini qəbul edir.

| Parametr   | Təyinatı                                                   |
| ---------- | ---------------------------------------------------------- |
| `q`        | Məhsul adında böyük-kiçik hərf fərqi olmadan mətn axtarır. |
| `category` | Kateqoriya adına dəqiq uyğunluğu yoxlayır.                 |
| `page`     | Müsbət tam ədəd. Standart dəyər `1`-dir.                   |
| `pageSize` | `1`–`100` aralığında tam ədəd. Standart dəyər `12`-dir.    |

Filtrlər birlikdə tətbiq olunur. Cavabda ad və ID üzrə sıralanan `items`, filtrə uyğun məhsul sayı `total`, sorğunun `page` və `pageSize` dəyərləri, eləcə də bütün bazadakı unikal `categories` qaytarılır. Boş nəticə HTTP `200` və `items: []` qaytarır. Yanlış parametrlər HTTP `400` qaytarır.

`GET /api/products/:id` bir məhsulu qaytarır. Yanlış UUID formatı HTTP `400`, tapılmayan məhsul HTTP `404` qaytarır. Hər iki endpoint `price` sahəsini JSON-da iki onluq rəqəmli string kimi qaytarır (məsələn, `"49.90"`).

## Qeydiyyat və giriş API-si

JWT imzalamaq və yoxlamaq üçün `backend/.env` faylında `JWT_SECRET` təyin edin. Açar ən azı 32 bayt olmalıdır. Təsadüfi dəyər yaratmaq üçün aşağıdakı əmri işlədin və çıxışı `JWT_SECRET` dəyəri kimi yalnız lokal `.env` faylına yazın.

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

| Endpoint                  | JSON sorğusu                | Cavab                                                                        |
| ------------------------- | --------------------------- | ---------------------------------------------------------------------------- |
| `POST /api/auth/register` | `name`, `email`, `password` | `201` və `{ user }`, yanlış məlumat üçün `400`, təkrar email üçün `409`.     |
| `POST /api/auth/login`    | `email`, `password`         | `200` və `{ token, user }`, yanlış email və ya şifrə üçün eyni `401` mesajı. |

Ad boşluqlar təmizləndikdən sonra 1–100, şifrə isə 8–128 simvol olmalıdır. Email kiçik hərflərə çevrilir və kənar boşluqlar təmizlənir. Yeni hesab `USER` rolu ilə yaranır. `user` obyekti `id`, `name`, `email`, `role` və `createdAt` sahələrini ehtiva edir.

JWT bir saat qüvvədədir. Qorunan marşrutlar üçün `Authorization: Bearer <token>` başlığı istifadə olunur. Middleware etibarsız, vaxtı bitmiş və ya göndərilməmiş token üçün `401`, admin icazəsi tələb olunan əməliyyatda `USER` rolu üçün `403` qaytarır.

## Kod yoxlamaları

| Komanda                     | Təyinatı                                             |
| --------------------------- | ---------------------------------------------------- |
| `npm run lint`              | ESLint ilə hər iki workspace-i yoxlayır.             |
| `npm run lint:fix`          | ESLint-in avtomatik düzəlişlərini tətbiq edir.       |
| `npm run format`            | Prettier ilə faylları formatlayır.                   |
| `npm run format:check`      | Faylların Prettier formatına uyğunluğunu yoxlayır.   |
| `npm run typecheck`         | Hər iki workspace-də `tsc --noEmit` işlədir.         |
| `npm run build -w frontend` | Frontend build-ini `frontend/dist/` qovluğuna yazır. |

Asılılıqlar quraşdırılanda Husky Git hook-larını aktivləşdirir. `pre-commit` stage edilmiş uyğun fayllara ESLint və Prettier tətbiq edir. `commit-msg` Conventional Commits formatını yoxlayır. `pre-push` TypeScript yoxlamasını və mövcud `test` skriptlərini işlədir.

# mini_online_shop
