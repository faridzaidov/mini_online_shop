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
