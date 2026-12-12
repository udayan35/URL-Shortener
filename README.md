# ✂️ Snip — URL Shortener Service

A full-stack URL shortening service with **stateful JWT authentication**, **RBAC**, **click analytics**, and full Docker containerisation.

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────┐
│              Nginx (port 80)                │
│  Reverse proxy + rate limiting + SSL-ready  │
└──────┬───────────────────────┬──────────────┘
       │                       │
┌──────▼──────┐       ┌───────▼──────────┐
│  Frontend   │       │    Backend API   │
│ React + CRA │       │ Node.js/Express  │
│ served by   │       │   port 5000      │
│   Nginx     │       └───────┬──────────┘
└─────────────┘               │
                      ┌───────▼──────────┐
                      │    MongoDB       │
                      │  (persistent     │
                      │   volume)        │
                      └──────────────────┘
```

## 🚀 Quick Start

### Prerequisites
- [Docker](https://docs.docker.com/get-docker/) & Docker Compose v2+

### Production (all services)

```bash
# 1. Clone and enter project
git clone <repo-url> && cd url-shortener

# 2. Set up environment
cp .env.example .env
# Edit .env with your JWT secrets (important for production!)

# 3. Launch everything
docker compose up --build -d

# 4. Open the app
open http://localhost
```

All four containers start: **nginx**, **frontend**, **backend**, **mongo**.

### Development mode (hot reload)

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build
```
- Frontend at **http://localhost:3000** (CRA dev server)
- Backend at **http://localhost:5000** (nodemon)
- MongoDB at **localhost:27017**

---

## 📁 Project Structure

```
url-shortener/
├── backend/                    # Node.js + Express API
│   ├── src/
│   │   ├── controllers/        # Request handlers
│   │   │   ├── auth.controller.js
│   │   │   ├── url.controller.js
│   │   │   ├── analytics.controller.js
│   │   │   ├── admin.controller.js
│   │   │   └── redirect.controller.js
│   │   ├── middleware/
│   │   │   ├── auth.middleware.js    # JWT verification + RBAC
│   │   │   └── validate.middleware.js
│   │   ├── models/
│   │   │   ├── User.model.js         # User schema + bcrypt
│   │   │   └── Url.model.js          # URL + analytics schema
│   │   ├── routes/
│   │   ├── utils/
│   │   │   ├── jwt.utils.js          # Token generation/verification
│   │   │   ├── logger.js             # Winston logger
│   │   │   └── deviceDetect.js       # UA parsing
│   │   ├── config/database.js
│   │   ├── app.js                    # Express app setup
│   │   └── server.js                 # Entry point
│   ├── Dockerfile
│   └── package.json
│
├── frontend/                   # React app
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.jsx            # Sidebar + topbar
│   │   │   ├── UI.jsx                # Design system components
│   │   │   └── LoadingSpinner.jsx
│   │   ├── context/AuthContext.js    # Auth state + JWT storage
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── DashboardPage.jsx     # Stats + charts
│   │   │   ├── LinksPage.jsx         # CRUD link table
│   │   │   ├── CreateLinkPage.jsx    # Link creation form
│   │   │   ├── AnalyticsPage.jsx     # Global analytics
│   │   │   ├── UrlAnalyticsPage.jsx  # Per-link analytics
│   │   │   └── AdminPage.jsx         # User management
│   │   ├── utils/api.js              # Axios + interceptors
│   │   └── styles/global.css
│   ├── Dockerfile
│   └── nginx.conf
│
├── nginx/nginx.conf            # Reverse proxy config
├── docker-compose.yml          # Production compose
├── docker-compose.dev.yml      # Dev overrides
└── mongo-init.js               # DB init script
```

---

## 🔐 Authentication & Authorization

### JWT Flow
1. **Register/Login** → server returns `accessToken` (7d) + `refreshToken` (30d)
2. All protected requests send `Authorization: Bearer <accessToken>`
3. On 401 `TOKEN_EXPIRED` → client silently exchanges `refreshToken` for new pair
4. **Refresh token rotation**: old token invalidated on use
5. Up to 5 refresh tokens stored per user; oldest pruned automatically

### RBAC Roles
| Role | Permissions |
|------|-------------|
| `user` | Create, view, manage own links and analytics |
| `moderator` | Same as user (can be extended) |
| `admin` | All of the above + user management, system stats |

### Security Controls
- **Account lockout** after 5 failed logins (2 hour lock)
- **Rate limiting**: 100 req/15min globally; 10 req/15min on auth routes
- **Input validation** via express-validator on all endpoints
- **Helmet.js** security headers
- **bcrypt** password hashing (cost factor 12)
- **URL validation**: must be valid `http/https` scheme

---

## 📡 API Reference

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Register new user |
| POST | `/api/auth/login` | No | Login, get tokens |
| POST | `/api/auth/refresh` | No | Refresh access token |
| POST | `/api/auth/logout` | Yes | Revoke refresh token |
| GET | `/api/auth/me` | Yes | Get current user |

### URLs
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/urls` | Yes | Create short URL |
| GET | `/api/urls` | Yes | List own URLs (paginated) |
| GET | `/api/urls/:id` | Yes | Get single URL |
| PUT | `/api/urls/:id` | Yes | Update URL |
| DELETE | `/api/urls/:id` | Yes | Delete URL |
| GET | `/api/urls/stats/dashboard` | Yes | Dashboard stats |

### Analytics
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/analytics/overview` | Yes | Aggregate analytics |
| GET | `/api/analytics/url/:id` | Yes | Per-URL analytics |

### Admin
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/admin/stats` | Admin | System stats |
| GET | `/api/admin/users` | Admin | List all users |
| PATCH | `/api/admin/users/:id/role` | Admin | Update user role |
| PATCH | `/api/admin/users/:id/toggle` | Admin | Toggle user status |

### Redirect
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/:shortCode` | Redirect to original URL |

---

## 🐳 Docker Services

| Service | Image | Port | Description |
|---------|-------|------|-------------|
| `nginx` | nginx:1.25-alpine | 80 | Reverse proxy |
| `frontend` | custom (nginx) | internal | React app |
| `backend` | custom (node:20-alpine) | 5000 | Express API |
| `mongo` | mongo:7.0 | 27017 | Database |

### Useful Docker commands
```bash
# View logs
docker compose logs -f backend
docker compose logs -f frontend

# Restart a service
docker compose restart backend

# Stop everything
docker compose down

# Stop and remove volumes (wipes DB!)
docker compose down -v

# Shell into backend
docker compose exec backend sh

# MongoDB shell
docker compose exec mongo mongosh urlshortener
```

---

## 🛠 Local Development (without Docker)

```bash
# Backend
cd backend
cp .env.example .env     # set MONGODB_URI and replace placeholder JWT secrets
npm install
npm run dev              # nodemon on :5000

# Frontend (new terminal)
cd frontend
cp .env.example .env
npm install
npm start                # CRA on :3000
```

Requires a MongoDB instance at `mongodb://localhost:27017`. The backend loads `backend/.env` regardless of the directory from which Node is launched.

---

## ☁️ Deploy on Render (single service)

The backend builds and serves the React frontend, so deploy the repository as one
Render **Web Service**:

1. Push the project to GitHub and create a new **Web Service** in Render connected
   to that repository.
2. Leave **Root Directory** empty so both `backend/` and `frontend/` are available.
3. Use these commands:

   | Setting | Value |
   |---------|-------|
   | Build Command | `npm install --prefix backend && npm install --prefix frontend && npm run build --prefix backend` |
   | Start Command | `npm start --prefix backend` |

4. Add these environment variables in Render:

   | Variable | Value |
   |----------|-------|
   | `NODE_ENV` | `production` |
   | `MONGODB_URI` | Connection string for a hosted MongoDB database, such as MongoDB Atlas |
   | `JWT_SECRET` | A unique, randomly generated secret of at least 32 characters |
   | `JWT_REFRESH_SECRET` | A different, unique random secret of at least 32 characters |
   | `BASE_URL` | Your Render service URL, for example `https://your-service.onrender.com` |
   | `FRONTEND_URL` | The same Render service URL |
   | `VITE_API_URL` | `/api` |

   Render provides `PORT` automatically. Set `VITE_API_URL` in the service
   environment before building; Vite embeds it into the frontend bundle.
5. In MongoDB Atlas, allow connections from Render (or configure network access
   for your deployment), then deploy. Open the Render service URL and check
   `/api/health` to verify the backend is responding.

The Render build installs the frontend dependencies and writes the production
bundle to `frontend/dist`; Express serves those files and the frontend routes.
Keep database credentials and JWT secrets in Render's environment settings, not
in committed files.

---

## 📊 Analytics Tracked
- Total & unique clicks per link
- Daily click counts (time-series)
- Device breakdown (desktop / mobile / tablet)
- Browser breakdown
- Country (requires Cloudflare or custom geo middleware)
- Referer URLs

---

## 🔧 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Backend port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://mongo:27017/urlshortener` |
| `JWT_SECRET` | Access token secret (32+ chars) | **required** |
| `JWT_EXPIRES_IN` | Access token TTL | `7d` |
| `JWT_REFRESH_SECRET` | Refresh token secret (32+ chars) | **required** |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token TTL | `30d` |
| `BASE_URL` | Public base URL for short links | `http://localhost` |
| `FRONTEND_URL` | Frontend URL (CORS) | `http://localhost` |
| `NODE_ENV` | `development` or `production` | `development` |

---

## 📝 License
MIT
