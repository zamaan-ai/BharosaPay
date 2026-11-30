# Fullstack Starter Template

A clean, hackathon-ready full-stack boilerplate built with **React**, **Vite**, **Tailwind CSS**, **Express**, and **MongoDB**. Clone it, install once, and start building your idea instead of wiring up routers, auth, CORS, and error handling under time pressure.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?logo=mongodb&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-blue)

---

## Table of Contents

1. [Project Introduction](#1-project-introduction)
2. [Features](#2-features)
3. [Technology Stack](#3-technology-stack)
4. [Folder Structure](#4-folder-structure)
5. [Prerequisites](#5-prerequisites)
6. [Installation Instructions](#6-installation-instructions)
7. [Environment Setup](#7-environment-setup)
8. [Running Frontend and Backend](#8-running-frontend-and-backend)
9. [Available NPM Scripts](#9-available-npm-scripts)
10. [API Endpoints](#10-api-endpoints)
11. [MongoDB Configuration](#11-mongodb-configuration)
12. [Authentication Usage](#12-authentication-usage)
13. [Troubleshooting](#13-troubleshooting)
14. [How to Fork or Use This Template](#14-how-to-fork-or-use-this-template)
15. [License](#15-license)

---

## 1. Project Introduction

This repository is a production-minded starting point for hackathons, student projects, and small MVPs. It gives you a working full-stack application on day one:

- A responsive React frontend with routing, reusable UI components, and real API calls.
- A modular Express API with MongoDB, validation, security middleware, and consistent errors.
- An optional JWT authentication module you can keep, extend, or delete.

The example homepage is intentionally small: it proves that the frontend, backend, and database wiring work, and it is easy to replace with your own product. The backend also starts **without MongoDB**, so you can explore the frontend and health endpoint before configuring a database. Database-dependent features report a clear `503` response while MongoDB is unavailable.

> **Design goal:** fewer moving parts, readable files, and no hidden magic. You should be able to understand the whole starter in one sitting.

---

## 2. Features

**Frontend**

- React 19 + Vite 7 with fast refresh.
- Tailwind CSS with a small reusable UI kit: buttons, cards, inputs, alerts, badges, avatars, and spinners.
- React Router with a main layout, protected route, login, registration, dashboard, and a real 404 page.
- Central Axios instance with environment-based API URL, credentials support, request timeout, and normalized errors.
- Auth context that restores the session from an httpOnly cookie.
- Loading, empty, success, and error states on the example screens.
- Responsive navigation with a mobile menu.

**Backend**

- Express 5 with `app.js` and `server.js` separated for testability.
- Modular routes, controllers, services, validators, and middleware.
- MongoDB + Mongoose connection that logs status and does not crash when the database is offline.
- Security defaults: Helmet, CORS with credentials, JSON body limits, cookie parsing, and rate limiting.
- Zod request validation with field-level errors.
- Centralized error handling and JSON 404 responses.
- Graceful shutdown on `SIGINT` / `SIGTERM`.

**Authentication (optional module)**

- User model with bcrypt password hashing.
- Register, login, logout, and current-user endpoints.
- JWT stored in an httpOnly cookie (Bearer tokens are also accepted).
- `requireAuth` middleware and a protected example endpoint.
- Stricter rate limit on authentication routes.

**Developer experience**

- One root command installs everything and one command runs both apps.
- `.env.example` files and comprehensive docs.
- No hardcoded secrets or committed `.env` files.

---

## 3. Technology Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| Frontend | React 19 | Component-based UI |
| Frontend | Vite 7 | Dev server and production build |
| Frontend | Tailwind CSS 3 | Utility-first styling |
| Frontend | React Router DOM 7 | Client-side routing |
| Frontend | Axios | HTTP client with centralized config |
| Frontend | Lucide React | Icons |
| Backend | Node.js 20.19+ / 22.12+ | Runtime |
| Backend | Express 5 | HTTP server and routing |
| Backend | MongoDB + Mongoose 9 | Database and models |
| Backend | Zod 4 | Request validation |
| Backend | bcrypt | Password hashing |
| Backend | jsonwebtoken | JWT creation and verification |
| Backend | Helmet, CORS, express-rate-limit, cookie-parser | Security and middleware |
| Tooling | concurrently | Run frontend and backend together |

---

## 4. Folder Structure

```text
fullstack-starter-template/
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── assets/                  # Images and fonts (empty by default)
│   │   ├── components/
│   │   │   ├── auth/
│   │   │   │   ├── AuthShell.jsx
│   │   │   │   └── ProtectedRoute.jsx
│   │   │   ├── ui/
│   │   │   │   ├── Alert.jsx
│   │   │   │   ├── Avatar.jsx
│   │   │   │   ├── Badge.jsx
│   │   │   │   ├── Button.jsx
│   │   │   │   ├── Card.jsx
│   │   │   │   ├── Input.jsx
│   │   │   │   └── Spinner.jsx
│   │   │   ├── ErrorBoundary.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── FullPageLoader.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── ScrollToTop.jsx
│   │   ├── context/                 # Auth context and provider
│   │   ├── hooks/                   # useAuth, useFetch
│   │   ├── layouts/                 # MainLayout
│   │   ├── pages/                   # Home, Login, Register, Dashboard, NotFound
│   │   ├── routes/                  # AppRoutes
│   │   ├── services/                # Axios instance + API modules
│   │   ├── utils/                   # Formatting, class names, field errors
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── backend/
│   ├── src/
│   │   ├── config/                  # env, database, constants
│   │   ├── controllers/             # HTTP handlers
│   │   ├── middlewares/             # auth, validation, errors, rate limit, logging
│   │   ├── models/                  # Mongoose models
│   │   ├── routes/                  # API route modules
│   │   ├── services/                # Business logic
│   │   ├── utils/                   # ApiError, asyncHandler, token, response
│   │   ├── validators/              # Zod schemas
│   │   ├── app.js                   # Express app configuration
│   │   └── server.js                # Server bootstrap and shutdown
│   ├── .env.example
│   └── package.json
├── docs/
│   └── API.md                       # Full API reference with examples
├── .editorconfig
├── .gitignore
├── LICENSE
├── package.json
└── README.md
```

---

## 5. Prerequisites

| Requirement | Version | Notes |
| --- | --- | --- |
| Node.js | `^20.19.0` or `>=22.12.0` | Required by Vite 7. Check with `node -v`. |
| npm | 10 or newer | Ships with modern Node versions. |
| Git | Any recent version | To clone or fork the repository. |
| MongoDB | 6 or newer (local or Atlas) | Optional to start, required for auth and any database feature. |

No global CLI tools are required.

---

## 6. Installation Instructions

### Quick start

```bash
git clone <your-repository-url>
cd fullstack-starter-template
npm run install:all
```

`npm run install:all` installs the root tooling, the frontend, and the backend in one step.

Then create your environment files:

**macOS / Linux / Git Bash**

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

**Windows PowerShell**

```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

Edit `backend/.env` and set a real `JWT_SECRET` (see [Environment Setup](#7-environment-setup)). The frontend `.env` is optional because it already defaults to `http://localhost:5000/api`.

Start both applications:

```bash
npm run dev
```

Open **http://localhost:5173**. The API runs at **http://localhost:5000/api**.

### Prefer installing separately?

```bash
npm install
npm install --prefix frontend
npm install --prefix backend
```

---

## 7. Environment Setup

Environment files are git-ignored. Only the `.env.example` files are committed. Never commit real secrets.

### Frontend (`frontend/.env`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `VITE_API_URL` | No | `http://localhost:5000/api` | Base URL of the API, including `/api`. Must be prefixed with `VITE_` to reach the browser. |

```env
VITE_API_URL=http://localhost:5000/api
```

### Backend (`backend/.env`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `PORT` | No | `5000` | Port the Express server listens on. |
| `NODE_ENV` | No | `development` | `development`, `production`, or `test`. |
| `MONGODB_URI` | No | `mongodb://127.0.0.1:27017/fullstack_starter` | Local MongoDB or Atlas connection string. |
| `JWT_SECRET` | Production: yes | Ephemeral dev secret | Signs JWTs. Use a long random value. |
| `CLIENT_URL` | No | `http://localhost:5173` | Allowed CORS origin(s). Comma-separate multiple URLs. |

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/fullstack_starter
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

Generate a strong secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Paste the output as `JWT_SECRET`. In development, if `JWT_SECRET` is missing, the server generates a temporary secret and warns you — sessions will be lost whenever the process restarts. In production, the server refuses to start without a secret of at least 32 characters.

> **Preview builds:** if you run `npm run preview`, the frontend is served from port `4173`. Add it to `CLIENT_URL`, for example `CLIENT_URL=http://localhost:5173,http://localhost:4173`, otherwise the browser will block API calls.

---

## 8. Running Frontend and Backend

### Run both (recommended)

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:5000/api
- Health check: http://localhost:5000/api/health

The Vite server is configured with `host: true`, so you can also open the app from a phone or another device on the same network using the Network URL printed in the terminal.

### Run them separately

```bash
npm run dev:frontend
npm run dev:backend
```

### Production build

```bash
npm run build
npm run preview
```

The frontend build is written to `frontend/dist`. Start the API in production mode with:

```bash
npm run start
```

When deploying, set `NODE_ENV=production`, a strong `JWT_SECRET`, your hosted `MONGODB_URI`, and the deployed frontend URL in `CLIENT_URL`.

### Quick verification

1. `GET http://localhost:5000/api/health` returns `"status": "ok"`.
2. The homepage shows **API connected** and loads the example JSON.
3. On the homepage, the database badge shows `connected` after MongoDB is running.
4. Registering an account redirects to the dashboard and the protected API card returns `200 OK`.

---

## 9. Available NPM Scripts

Run these from the repository root unless noted.

| Command | Description |
| --- | --- |
| `npm run install:all` | Install root, frontend, and backend dependencies. |
| `npm run dev` | Start frontend and backend together with concurrently. |
| `npm run dev:frontend` | Start only Vite (`frontend`). |
| `npm run dev:backend` | Start only the API with Node watch mode (`backend`). |
| `npm run build` | Create the production frontend build in `frontend/dist`. |
| `npm run preview` | Serve the built frontend locally on port `4173`. |
| `npm run start` | Start the backend without watch mode. |

Inside each workspace:

| Location | Command | Description |
| --- | --- | --- |
| `frontend/` | `npm run dev` | Vite dev server (port 5173). |
| `frontend/` | `npm run build` | Production build. |
| `frontend/` | `npm run preview` | Preview the production build (port 4173). |
| `backend/` | `npm run dev` | API with `node --watch`. |
| `backend/` | `npm start` | API without watch mode. |

---

## 10. API Endpoints

All responses use a consistent JSON envelope:

```json
{
  "success": true,
  "message": "Human readable message",
  "data": {}
}
```

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api` | Public | API welcome message and endpoint list. |
| `GET` | `/api/health` | Public | Server status, uptime, environment, and database state. |
| `GET` | `/api/v1/example` | Public | Sample JSON payload for frontend/backend testing. |
| `GET` | `/api/v1/example/protected` | Session | Demonstrates a protected endpoint. |
| `POST` | `/api/v1/auth/register` | Public | Create an account and set the auth cookie. |
| `POST` | `/api/v1/auth/login` | Public | Log in and set the auth cookie. |
| `POST` | `/api/v1/auth/logout` | Public | Clear the auth cookie. |
| `GET` | `/api/v1/auth/me` | Session | Return the currently authenticated user. |

**Status codes used by the API:** `200`, `201`, `204` (CORS preflight), `400`, `401`, `403`, `404`, `409`, `422`, `429`, `500`, `503`.

Example requests:

```bash
# Health
curl http://localhost:5000/api/health

# Public example
curl http://localhost:5000/api/v1/example

# Register and keep the auth cookie
curl -i -c cookies.txt http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Ada Lovelace","email":"ada@example.com","password":"password123"}'

# Call the protected endpoint with the cookie
curl -b cookies.txt http://localhost:5000/api/v1/example/protected
```

The complete request/response reference, validation errors, and auth flow live in **[docs/API.md](docs/API.md)**.

---

## 11. MongoDB Configuration

### Local MongoDB

1. Install MongoDB Community Server for your operating system, or run it with Docker.
2. Start the service (installer-dependent). Common checks:
   - macOS: `brew services start mongodb-community`
   - Linux: `sudo systemctl start mongod`
   - Windows: start the MongoDB service from Services
3. Keep the default URI in `backend/.env`:

   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017/fullstack_starter
   ```

4. Restart the backend and look for:

   ```text
   [db] MongoDB connected (127.0.0.1/fullstack_starter)
   ```

### MongoDB Atlas

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and allow your IP address under **Network Access**.
3. Copy the connection string and include a database name:

   ```env
   MONGODB_URI=mongodb+srv://USER:PASSWORD@cluster0.example.mongodb.net/fullstack_starter?retryWrites=true&w=majority
   ```

4. URL-encode special characters in the password.

### Running without a database

The API intentionally does **not** crash when MongoDB is unavailable. At startup you will see:

```text
[db] MongoDB is unavailable. The API is still running, but database features are disabled.
```

Behavior in that mode:

| Feature | Without MongoDB |
| --- | --- |
| `/api`, `/api/health`, `/api/v1/example` | Works normally |
| Home, login, register, 404 pages | Render normally |
| `/api/health` database badge | `disconnected` |
| Register, login, `/auth/me` with a session, protected example | `503 Service Unavailable` |
| Saving data through Mongoose | Disabled |

There is no background reconnect loop. Start MongoDB (or fix the URI), then restart the backend. The connection uses `serverSelectionTimeoutMS: 5000` and disables command buffering, so database-backed requests fail fast with a clear response instead of hanging.

---

## 12. Authentication Usage

The auth module is optional and self-contained. It demonstrates a secure cookie-based JWT setup:

1. `POST /api/v1/auth/register` validates input with Zod, hashes the password with bcrypt, creates the user, and sets a JWT cookie.
2. The JWT lives in an **httpOnly** cookie named `token` for 7 days. JavaScript in the browser cannot read it. Axios sends it because `withCredentials: true` is set.
3. Protected routes use the `requireAuth` middleware, which also accepts `Authorization: Bearer <token>` for non-browser clients.
4. Passwords are hashed with bcrypt (10 rounds) and never returned by the API.
5. Login and registration are rate limited to 20 attempts per 15 minutes per IP; the whole API allows 300 requests per 15 minutes.

Password hashing lives in `backend/src/models/User.js`. Raise the bcrypt cost if your project needs it.

### Protect a new route

```js
import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.js';

const router = Router();

router.get('/private', requireAuth, (req, res) => {
  res.json({ success: true, message: `Hello ${req.user.name}`, data: null });
});

export default router;
```

If the route also needs the database, `requireAuth` already checks that a connection exists before looking up the user.

### Using curl

```bash
# Register (saves the cookie)
curl -i -c cookies.txt http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Ada Lovelace","email":"ada@example.com","password":"password123"}'

# Log in on another machine/session
curl -i -c cookies.txt http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ada@example.com","password":"password123"}'

# Current user
curl -b cookies.txt http://localhost:5000/api/v1/auth/me

# Protected example
curl -b cookies.txt http://localhost:5000/api/v1/example/protected

# Logout (clears the cookie)
curl -i -b cookies.txt -X POST http://localhost:5000/api/v1/auth/logout
```

### Production cookie notes

- Cookies are `SameSite=Lax` in development and `SameSite=None; Secure` in production so a separately hosted frontend can send them.
- Production therefore requires **HTTPS** on both the frontend and API.
- Set `CLIENT_URL` to the exact frontend origin (no wildcards) and `VITE_API_URL` to the HTTPS API URL.
- If you need stronger CSRF protection for a high-stakes app, add a CSRF token middleware; the starter keeps the cookie setup intentionally simple.

### Removing the auth module

You can delete or ignore these pieces without breaking the rest of the starter:

- Backend: `routes/auth.routes.js`, `controllers/auth.controller.js`, `services/auth.service.js`, `models/User.js`, `middlewares/auth.js`, `validators/auth.validator.js`, and the auth helpers in `utils/token.js`; remove the auth and protected routes from `routes/index.js` / `routes/example.routes.js`.
- Frontend: `pages/LoginPage.jsx`, `pages/RegisterPage.jsx`, `pages/DashboardPage.jsx`, `context/`, `hooks/useAuth.js`, `components/auth/`, and the auth calls in `services/auth.service.js`; remove the routes and provider.

The public homepage and example API do not depend on auth.

---

## 13. Troubleshooting

### `MongooseServerSelectionError` or `connect ECONNREFUSED 127.0.0.1:27017`

MongoDB is not running, or `MONGODB_URI` is wrong. Start MongoDB, check the URI, and restart the backend. Until then, expect `503` on auth endpoints. The API and homepage still work.

### `Cannot reach the API at http://localhost:5000/api`

- Make sure the backend is running (`npm run dev:backend`).
- Check that `VITE_API_URL` points to the correct host, port, and `/api` suffix.
- If you changed `PORT`, update `VITE_API_URL`.
- Check the backend terminal for startup errors.

### A `401` for `/api/v1/auth/me` appears in the browser console on first load

This is expected when you are not signed in. The auth context probes for an existing session and treats `401` as “guest”. The browser logs failed HTTP requests even when the app handles them gracefully.

### `CORS: Origin ... is not allowed` or browser CORS errors

Add the exact frontend origin to `CLIENT_URL` in `backend/.env` and restart the backend. For multiple origins, separate them with commas:

```env
CLIENT_URL=http://localhost:5173,http://localhost:4173
```

Check the protocol, host, and port carefully — `http://localhost:5173` and `http://127.0.0.1:5173` are different origins.

### `429 Too Many Requests`

Rate limits are per IP: 300 requests per 15 minutes across `/api`, and 20 per 15 minutes on login/register. Wait for the window to reset or adjust the limits in `backend/src/middlewares/rateLimit.js`.

### `EADDRINUSE: address already in use :::5000`

Another process is using port 5000. Stop it, or change `PORT` in `backend/.env` and update `VITE_API_URL` to match.

Vite automatically tries another port if `5173` is busy. If it prints `5174` (or higher), add that origin to `CLIENT_URL`.

### I get logged out after every backend restart

Set a persistent `JWT_SECRET` in `backend/.env`. Without it, development mode generates a temporary secret each time the server starts.

### Login works locally but the cookie is missing in production

Production cookies are `Secure` and `SameSite=None`, which requires HTTPS. Also verify:

- The frontend calls the API through HTTPS.
- `CLIENT_URL` exactly matches the deployed frontend origin.
- The API response includes `Access-Control-Allow-Credentials: true` and the correct origin.
- The browser is not blocking third-party cookies for a completely different domain setup. Serving the frontend and API on the same site (for example `app.example.com` and `api.example.com`) is the simplest option.

### Dependency or Node version errors

Verify `node -v` is `20.19+` or `22.12+`. Then reinstall from scratch:

```bash
# macOS / Linux / Git Bash
rm -rf node_modules frontend/node_modules backend/node_modules
npm run install:all
```

```powershell
# Windows PowerShell
Remove-Item -Recurse -Force node_modules, frontend/node_modules, backend/node_modules
npm run install:all
```

### MongoDB Atlas connection timeouts

Check the cluster’s **Network Access** allowlist (add your current IP or `0.0.0.0/0` for a short-lived demo), the database user’s password, and whether the URI includes a database name.

---

## 14. How to Fork or Use This Template

### Use it as a GitHub template

1. Open the repository on GitHub.
2. Click **Use this template** → **Create a new repository**.
3. Choose the owner, repository name, and visibility, then create it.
4. Clone your new repository and install:

   ```bash
   git clone <your-new-repository-url>
   cd <your-new-repository-name>
   npm run install:all
   ```

5. Copy the env examples, start MongoDB, and run `npm run dev`.

With the GitHub CLI:

```bash
gh repo create my-hackathon-project \
  --template <template-owner>/fullstack-starter-template \
  --public \
  --clone
```

Replace `<template-owner>` and the template name with the actual repository.

### Fork it instead

1. Click **Fork** on GitHub and create the fork under your account.
2. Clone **your fork**:

   ```bash
   git clone https://github.com/<your-username>/fullstack-starter-template.git
   cd fullstack-starter-template
   npm run install:all
   ```

3. Add your changes and push to your fork.

### Make it yours

- Update the `name` and `description` fields in `package.json`, `frontend/package.json`, and `backend/package.json`.
- Replace this README, the MIT copyright line, and the example pages.
- Rename the database in `MONGODB_URI` for each project.
- Keep `.env` files out of git and rotate any secret that was ever exposed.

> Repository owners: to make this repository a GitHub template, open **Settings → General** and enable **Template repository**.

---

## 15. License

Released under the [MIT License](LICENSE). Use it, modify it, and ship it. Attribution is appreciated but not required.