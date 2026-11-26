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

| Parametr    | Təyinatı                                                              |
| ----------- | --------------------------------------------------------------------- |
| `q`         | Məhsul adında böyük-kiçik hərf fərqi olmadan mətn axtarır.            |
| `category`  | Kateqoriya adına dəqiq uyğunluğu yoxlayır.                            |
| `page`      | Müsbət tam ədəd. Standart dəyər `1`-dir.                              |
| `pageSize`  | `1`–`100` aralığında tam ədəd. Standart dəyər `12`-dir.               |
| `sortBy`    | `name`, `price`, `stock` və ya `category`. Standart dəyər `name`-dir. |
| `sortOrder` | `asc` və ya `desc`. Standart dəyər `asc`-dir.                         |

Filtrlər birlikdə tətbiq olunur. Sıralama səhifələmədən əvvəl aparılır. Sıralama sahəsi eyni olduqda ID üzrə artan sıra tətbiq olunur. Cavabda `items`, filtrə uyğun məhsul sayı `total`, sorğunun `page` və `pageSize` dəyərləri, eləcə də bütün bazadakı unikal `categories` qaytarılır. Boş nəticə HTTP `200` və `items: []` qaytarır. Yanlış parametrlər HTTP `400` qaytarır.

`GET /api/products/:id` bir məhsulu qaytarır. Yanlış UUID formatı HTTP `400`, tapılmayan məhsul HTTP `404` qaytarır. Hər iki endpoint `price` sahəsini JSON-da iki onluq rəqəmli string kimi qaytarır (məsələn, `"49.90"`).

### Məhsul idarəetməsi

Aşağıdakı endpointlər `Authorization: Bearer <token>` başlığı və `ADMIN` rolu tələb edir. Token olmadıqda və ya etibarsız olduqda `401`, adi istifadəçi üçün `403` qaytarılır.

| Endpoint                   | Uğurlu cavab               |
| -------------------------- | -------------------------- |
| `POST /api/products`       | `201` və yaradılmış məhsul |
| `PUT /api/products/:id`    | `200` və yenilənmiş məhsul |
| `DELETE /api/products/:id` | Boş gövdə ilə `204`        |

POST və PUT JSON gövdəsində `name`, `price`, `stock`, `category` və `imageUrl` tələb olunur. Ad 1–100 simvol, kateqoriya boş olmayan mətn, `imageUrl` isə HTTP və ya HTTPS ünvanı olmalıdır. `price` müsbət ədəd və ya decimal string ola bilər. Tam hissədə ən çox 10, onluq hissədə isə ən çox 2 rəqəm qəbul olunur. `stock` `0`–`2147483647` aralığında tam ədəddir. `description` mətn və ya `null` ola bilər. Sahə göndərilmədikdə `null` saxlanılır. Yazma cavablarında `price` iki onluq rəqəmli string-dir. Yanlış sahə və ya ID üçün `400`, mövcud olmayan məhsul üçün `404` qaytarılır.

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

### Lokal admin hesabı

Migrasiyaları tətbiq etdikdən sonra `ADMIN_EMAIL` və `ADMIN_PASSWORD` dəyərlərini mühitdə və ya lokal `backend/.env` faylında təyin edin. İstəyə bağlı `ADMIN_NAME` üçün standart dəyər `Admin`-dir. Şifrə qeydiyyatdakı kimi 8–128 simvol olmalıdır.

```sh
npm run admin:create -w backend
```

Skript hesabı `ADMIN` rolu ilə yaradır. Eyni email artıq istifadə olunursa, xəta qaytarır və mövcud hesabı dəyişdirmir. Hesab yaradıldıqdan sonra lokal `.env` faylından `ADMIN_PASSWORD` dəyərini çıxarın. Admin tokenini `POST /api/auth/login` ilə əldə edin.

## Sifariş API-si

`POST /api/orders` üçün `Authorization: Bearer <token>` və `Content-Type: application/json` başlıqlarını göndərin. `items` boş olmamalıdır. Hər məhsul ID-si bir dəfə göndərilir və `quantity` müsbət tam ədəd olmalıdır. Telefon nömrəsi 7–15 rəqəm daşımalıdır. Nömrədə `+`, boşluq, mötərizə və defis işlətmək olar.

```json
{
  "name": "Nümunə Alıcı",
  "phone": "+994 50 123 45 67",
  "address": "Bakı, Nümunə küçəsi 10",
  "items": [
    { "productId": "714dbbaa-458b-464a-9e6e-cf44a1ab8625", "quantity": 2 }
  ]
}
```

Uğurlu cavab `201` və `{ order }` obyektidir. `order` daxilində `id`, `userId`, `name`, `phone`, `address`, `totalPrice`, `status`, `createdAt` və `items` sahələri olur. Yeni sifarişin statusu `pending`-dir. Hər məhsul sətrində `id`, `productId`, `productName`, `quantity` və `unitPrice` olur. Server istifadəçini sessiyadan, məhsul adını və qiymətini bazadan götürür. Yuxarıdakı nümunədə `unitPrice` `"49.90"`, `totalPrice` isə `"99.80"` kimi qaytarılır.

Yanlış sorğu `400`, etibarsız və ya göndərilməmiş token `401`, mövcud olmayan məhsul `404`, çatışmayan stok isə `409` qaytarır. Məhsul xətaları cavabda `productId` sahəsini də ehtiva edir.

`GET /api/orders/my` üçün `Authorization: Bearer <token>` başlığını göndərin. Endpoint daxil olmuş istifadəçinin sifarişlərini `200` və `{ "orders": [...] }` formatında qaytarır. Sifarişlər `createdAt` üzrə yenidən köhnəyə, tarix eyni olduqda isə `id` üzrə azalan sırada verilir.

Hər sifarişdə `id`, `createdAt`, `status`, `totalPrice` və `items` sahələri var. Məhsul sətri `id`, `productId`, `productName`, `imageUrl`, `quantity` və `unitPrice` sahələrini qaytarır. Məhsul adı, şəkil ünvanı və vahid qiyməti sifariş anında saxlanılır. Köhnə sifarişlər üçün migrasiya kataloqda qalan məhsulların şəkil ünvanlarını əlavə edir. Şəkil ünvanı tapılmayanda `imageUrl` dəyəri `null` olur. Məbləğlər `"49.90"` kimi iki onluq rəqəmli string-dir. Sifariş olmadıqda `{ "orders": [] }`, token olmadıqda və ya etibarsız olduqda `401` qaytarılır.

### Admin sifariş API-si

`GET /api/orders` və `PATCH /api/orders/:id/status` üçün `Authorization: Bearer <token>` və `ADMIN` rolu tələb olunur. Etibarsız və ya göndərilməmiş token `401`, adi istifadəçi `403` alır.

| GET parametri | Qəbul edilən dəyər                                                                                 |
| ------------- | -------------------------------------------------------------------------------------------------- |
| `status`      | `pending`, `confirmed`, `delivered` və ya `cancelled`. Göndərilmədikdə bütün statuslar göstərilir. |
| `page`        | Müsbət tam ədəd. Standart `1`-dir.                                                                 |
| `pageSize`    | `1`–`100` aralığında tam ədəd. Standart `12`-dir.                                                  |
| `sortBy`      | `createdAt`, `totalPrice` və ya `status`. Standart `createdAt`-dır.                                |
| `sortOrder`   | `asc` və ya `desc`. Standart `desc`-dir.                                                           |

GET sorğusu `200` və `{ orders, total, page, pageSize }` qaytarır. `total` filtrə uyğun sifarişlərin sayıdır. Status üzrə artan sıra `pending`, `confirmed`, `delivered`, `cancelled` ardıcıllığındadır. Eyni sıralama dəyərində ID üzrə azalan sıra tətbiq olunur. Hər sətirdə `id`, alıcının `name` sahəsi, `createdAt`, `status` və `totalPrice` olur. Məbləğ `"49.90"` kimi string-dir. Filtrə uyğun sifariş olmadıqda `orders` boş siyahıdır.

PATCH sorğusu UUID və `{"status":"confirmed"}` kimi JSON gövdəsi qəbul edir. Cavab `200` və eyni sahələrlə `{ order }` obyektidir. `cancelled` statusuna keçəndə mövcud məhsulların sayı stoka qaytarılır. Sifariş yenidən aktivləşdiriləndə həmin say stokdan çıxılır. Eyni status təkrar göndərildikdə stok dəyişmir. Yanlış parametrlər, ID və ya status `400`, tapılmayan sifariş `404` qaytarır. Stok dəyişikliyi mümkün olmadıqda `409` qaytarılır və sifarişin statusu ilə stok əvvəlki vəziyyətdə qalır. `20261126000000_restore_cancelled_order_stock` migrasiyası əvvəl ləğv olunmuş sifarişlərin məhsullarını stoka qaytarır.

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
