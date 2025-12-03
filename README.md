
# BookLens Fullstack (Frontend + Backend + PostgreSQL + Nginx + Docker)

Цей проект містить:

- **frontend/** — Vite + React (ваш BookLens UI)
- **backend/** — Node.js + Express + PostgreSQL + JWT
- **nginx/** — конфіг з реверс-проксі (frontend + /api -> backend)
- **docker-compose.yml** — запуск усієї інфри однією командою

## Швидкий старт (Docker / VPS)

```bash
cd booklens-fullstack
docker compose up --build
```

Після цього:

- фронт + бек + nginx будуть доступні на `http://localhost/`
- API доступний за `http://localhost/api/...`

### Основні бекенд-ендпоінти

- `POST /api/auth/register` — реєстрація
- `POST /api/auth/login` — логін (повертає `{ token }`)
- `GET /api/profile` — профіль поточного користувача
- `PUT /api/profile` — оновлення профілю
- `GET /api/books` — мої книги
- `POST /api/books` — додати книгу
- `PUT /api/books/:id` — оновити книгу
- `DELETE /api/books/:id` — видалити книгу
- `GET /api/search?q=...` — пошук по своїх книгах
- `GET /api/recommendations` — прості рекомендації
- `GET /api/social/feed` — демо-фід спільноти

> **Увага:** усі ці ендпоінти очікують заголовок  
> `Authorization: Bearer JWT_TOKEN`, крім `/auth/register` та `/auth/login`.

### Інтеграція фронта з беком

У **`frontend/src/api.ts`** є готовий клієнт:

- `login`, `register`
- `fetchProfile`, `updateProfile`
- `fetchBooks`, `createBook`, `updateBook`, `deleteBook`
- `searchBooks`, `fetchRecommendations`

У **`BookLoversLibraryScreen`** доданий `useEffect`, який намагається тягнути книги з `/api/books`.  
Якщо бекенд не відповідає або нема токена — екран працює на мокових даних, як і раніше.

---

## Продакшн-розгортання без Docker (Node + PM2 + Nginx)

### Backend (PM2)

На сервері:

```bash
cd backend
cp .env.example .env   # відредагувати доступ до реальної PostgreSQL
npm install
npm install -g pm2
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup
```

### Nginx (reverse proxy)

Стандартний варіант: Nginx слухає 80/443 і прокидує:

- `/` → frontend (наприклад, статика з `frontend/dist`)
- `/api/` → backend `http://127.0.0.1:4000/`

У docker-версії приклад конфігурації вже є в `nginx/nginx.conf`.

### Frontend (build + статика)

```bash
cd frontend
npm install
npm run build
```

Потім вказати Nginx на папку `frontend/dist` як `root` сайту.

---

Якщо хочеш, можу окремо:

- переробити конкретні екрани (профіль, бібліотека, рекомендації) на 100% живу роботу з бекендом
- додати завантаження обкладинок книг (через URL або S3/Cloudinary)
- додати соц. логін (Google/Facebook) через OAuth
