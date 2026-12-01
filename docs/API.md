# API Reference

Complete request and response reference for the BharosaPay Escrow API.

- [Base URL](#base-url)
- [Conventions](#conventions)
- [Response envelopes](#response-envelopes)
- [Status codes](#status-codes)
- [Rate limiting](#rate-limiting)
- [CORS](#cors)
- [Endpoints](#endpoints)
  - [GET /api](#get-api)
  - [GET /api/health](#get-apihealth)
  - [BharosaPay Escrow Endpoints](#bharosapay-escrow-endpoints)
    - [GET /api/v1/orders](#get-apiv1orders)
    - [GET /api/v1/orders/:orderId](#get-apiv1ordersorderid)
    - [POST /api/v1/orders](#post-apiv1orders)
    - [POST /api/v1/orders/:orderId/lock](#post-apiv1ordersorderidlock)
    - [POST /api/v1/orders/:orderId/pickup](#post-apiv1ordersorderidpickup)
    - [POST /api/v1/orders/:orderId/out-for-delivery](#post-apiv1ordersorderidout-for-delivery)
    - [POST /api/v1/orders/:orderId/verify-handover](#post-apiv1ordersorderidverify-handover)
    - [POST /api/v1/orders/:orderId/reject](#post-apiv1ordersorderidreject)
    - [GET /api/v1/orders/whatsapp-logs](#get-apiv1orderswhatsapp-logs)
  - [GET /api/v1/example](#get-apiv1example)
  - [GET /api/v1/example/protected](#get-apiv1exampleprotected)
  - [POST /api/v1/auth/register](#post-apiv1authregister)
  - [POST /api/v1/auth/login](#post-apiv1authlogin)
  - [POST /api/v1/auth/logout](#post-apiv1authlogout)
  - [GET /api/v1/auth/me](#get-apiv1authme)
- [Authentication flow](#authentication-flow)
- [Validation errors](#validation-errors)
- [Behavior without MongoDB](#behavior-without-mongodb)

## Base URL

| Environment | URL |
| --- | --- |
| Local development | `http://localhost:5000/api` |
| Production | `https://your-api-host.example.com/api` |

The bundled frontend reads this value from `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

## Conventions

- All request and response bodies are JSON (`Content-Type: application/json`).
- Field names use `camelCase`.
- IDs are returned as strings in the `id` field (not `_id`).
- Timestamps are ISO 8601 strings in UTC.
- Authentication uses a JWT delivered in an **httpOnly cookie** named `token`. API clients that cannot store cookies may send `Authorization: Bearer <token>` instead.
- The cookie is `SameSite=Lax` in development and `SameSite=None; Secure` in production, so production requires HTTPS.

## Response envelopes

Every success response uses the same shape:

```json
{
  "success": true,
  "message": "Human readable message",
  "data": {}
}
```

Every error response uses:

```json
{
  "success": false,
  "message": "Human readable message",
  "errors": [
    { "field": "email", "message": "Please provide a valid email address." }
  ]
}
```

`errors` is only present when there is field-level detail (validation, duplicate keys). In development, unexpected `5xx` errors also include a `stack` field; this is never sent in production.

## Status codes

| Code | Meaning | Typical cause |
| --- | --- | --- |
| `200` | OK | Successful `GET`, login, logout |
| `201` | Created | Successful registration |
| `400` | Bad Request | Malformed JSON, invalid Mongoose value |
| `401` | Unauthorized | Missing, invalid, or expired session |
| `403` | Forbidden | Origin blocked by CORS |
| `404` | Not Found | Unknown route or resource |
| `409` | Conflict | Email already registered |
| `422` | Unprocessable Entity | Zod validation failed |
| `429` | Too Many Requests | Rate limit exceeded |
| `500` | Internal Server Error | Unexpected failure |
| `503` | Service Unavailable | MongoDB is not connected |

## Rate limiting

Limits are per IP address and reset on a rolling window.

| Scope | Limit | Window | Applies to |
| --- | --- | --- | --- |
| API | 300 requests | 15 minutes | Every route under `/api` |
| Auth | 20 requests | 15 minutes | `POST /auth/register`, `POST /auth/login` |

When a limit is exceeded the API responds with `429`:

```json
{
  "success": false,
  "message": "Too many authentication attempts. Please try again in 15 minutes."
}
```

Standard `RateLimit-*` headers (draft-8) are included. Behind a reverse proxy, production sets `trust proxy` so the real client IP is used.

## CORS

Allowed browser origins come from `CLIENT_URL` in `backend/.env`. Multiple origins can be comma-separated:

```env
CLIENT_URL=http://localhost:5173,https://my-app.vercel.app
```

- Requests without an `Origin` header (curl, server-to-server, same-origin) are allowed.
- Requests with credentials are supported, so the frontend Axios instance uses `withCredentials: true`.
- A disallowed origin receives `403` with a message pointing at `CLIENT_URL`.

## Endpoints

### GET /api

Service metadata and a quick index of available endpoints.

```bash
curl http://localhost:5000/api
```

```json
{
  "success": true,
  "message": "Welcome to the BharosaPay Escrow API.",
  "data": {
    "name": "BharosaPay Escrow API",
    "version": "1.0.0",
    "environment": "development",
    "endpoints": {
      "health": "GET /api/health",
      "orders": "GET /api/v1/orders",
      "orderDetails": "GET /api/v1/orders/:orderId",
      "createOrder": "POST /api/v1/orders",
      "lockEscrow": "POST /api/v1/orders/:orderId/lock",
      "markPickup": "POST /api/v1/orders/:orderId/pickup",
      "outForDelivery": "POST /api/v1/orders/:orderId/out-for-delivery",
      "verifyHandover": "POST /api/v1/orders/:orderId/verify-handover",
      "rejectOrder": "POST /api/v1/orders/:orderId/reject",
      "whatsappLogs": "GET /api/v1/orders/whatsapp-logs",
      "example": "GET /api/v1/example",
      "protectedExample": "GET /api/v1/example/protected",
      "register": "POST /api/v1/auth/register",
      "login": "POST /api/v1/auth/login",
      "logout": "POST /api/v1/auth/logout",
      "currentUser": "GET /api/v1/auth/me"
    },
    "documentation": "See docs/API.md in the repository for full request and response examples."
  }
}
```

### GET /api/health

Liveness/readiness probe. Always returns `200` while the process is running, even if MongoDB is down, so hosting platforms can probe the server.

```bash
curl http://localhost:5000/api/health
```

```json
{
  "success": true,
  "message": "Server is healthy.",
  "data": {
    "status": "ok",
    "service": "BharosaPay Escrow API",
    "version": "1.0.0",
    "environment": "development",
    "uptimeSeconds": 42,
    "timestamp": "2026-11-29T12:00:00.000Z",
    "database": {
      "status": "connected",
      "connected": true
    }
  }
}
```

When MongoDB is unavailable, `database` becomes:

```json
{
  "database": {
    "status": "disconnected",
    "connected": false
  }
}
```

`status` can be one of `disconnected`, `connected`, `connecting`, or `disconnecting`.

---

## BharosaPay Escrow Endpoints

### GET /api/v1/orders

Returns the list of all active and historic escrow orders, along with global analytics (total escrow volume, locked volume, protected courier earnings, and prevented RTO losses).

```http
GET /api/v1/orders
```

Response (`200`):

```json
{
  "success": true,
  "message": "Orders retrieved successfully.",
  "data": {
    "orders": [...],
    "stats": {
      "totalOrders": 12,
      "activeEscrowOrders": 4,
      "activeVolumeInEscrow": 9600,
      "settledOrders": 7,
      "rejectedOrders": 1,
      "totalVolumeEscrowed": 28800,
      "courierEarningsProtected": 1200,
      "rtoLossesPrevented": 150
    }
  }
}
```

### GET /api/v1/orders/:orderId

Retrieves full order state, buyer/seller/courier VPAs, current status, payment reference, pre-auth lien UTR, and timestamped audit timeline.

```http
GET /api/v1/orders/TD-94821
```

Response (`200`):

```json
{
  "success": true,
  "message": "Order retrieved successfully.",
  "data": {
    "order": {
      "orderId": "TD-94821",
      "sellerName": "Zehra Boutique",
      "sellerUpi": "zehraboutique@okaxis",
      "buyerName": "Priya Sharma",
      "buyerUpi": "priya@okhdfcbank",
      "itemTitle": "Embroidered Pashmina Shawl",
      "itemPrice": 2400,
      "deliveryFee": 100,
      "totalAmount": 2500,
      "status": "ESCROW_LOCKED",
      "upiUtr": "402891829401",
      "settlementUtr": null,
      "handoverCode": "482910",
      "timeline": [...]
    }
  }
}
```

### POST /api/v1/orders

Creates a new escrow order initiated by the merchant and generates a shareable WhatsApp link.

```http
POST /api/v1/orders
Content-Type: application/json

{
  "sellerName": "Zehra Boutique",
  "sellerPhone": "+91 98450 11223",
  "sellerUpi": "zehraboutique@okaxis",
  "buyerName": "Priya Sharma",
  "buyerPhone": "+91 98765 88990",
  "buyerUpi": "priya@okhdfcbank",
  "deliveryAddress": "Flat 402, Skyline Residency, Indiranagar",
  "city": "Bengaluru",
  "itemTitle": "Embroidered Pashmina Shawl",
  "itemPrice": 2400,
  "deliveryFee": 100
}
```

Response (`201`):

```json
{
  "success": true,
  "message": "Escrow order created. Link generated for WhatsApp.",
  "data": {
    "order": {
      "orderId": "TD-A8B9C",
      "status": "CREATED",
      "totalAmount": 2500,
      "handoverCode": "749102"
    },
    "escrowLink": "http://localhost:5180/pay/TD-A8B9C",
    "whatsappShareUrl": "https://wa.me/919876588990?text=..."
  }
}
```

### POST /api/v1/orders/:orderId/lock

Locks buyer funds into the ICICI Bank Nodal Escrow Vault via NPCI UPI 2.0 Pre-Auth Lien Mandate.

```http
POST /api/v1/orders/TD-94821/lock
Content-Type: application/json

{
  "paymentMethod": "UPI",
  "buyerUpi": "priya@okhdfcbank"
}
```

Response (`200`):

```json
{
  "success": true,
  "message": "Funds locked in ICICI Bank Escrow Vault! Secret handover OTP issued to buyer.",
  "data": {
    "order": {
      "orderId": "TD-94821",
      "status": "ESCROW_LOCKED",
      "upiUtr": "439281729301",
      "handoverCode": "482910"
    }
  }
}
```

### POST /api/v1/orders/:orderId/pickup

Marks parcel picked up from the merchant by the courier.

```http
POST /api/v1/orders/TD-94821/pickup
Content-Type: application/json

{
  "courierName": "Ravi Kumar (Express Rider #48)",
  "courierPhone": "+91 91234 56780",
  "courierUpi": "rider.ravi@okaxis"
}
```

Response (`200`):

```json
{
  "success": true,
  "message": "Parcel marked as PICKED_UP.",
  "data": {
    "order": {
      "orderId": "TD-94821",
      "status": "PICKED_UP"
    }
  }
}
```

### POST /api/v1/orders/:orderId/out-for-delivery

Marks courier arrival at the buyer's doorstep.

```http
POST /api/v1/orders/TD-94821/out-for-delivery
```

### POST /api/v1/orders/:orderId/verify-handover

Verifies the buyer's 6-digit OTP against the stored cryptographic SHA-256 hash and executes instant IMPS split settlement.

```http
POST /api/v1/orders/TD-94821/verify-handover
Content-Type: application/json

{
  "code": "482910"
}
```

Response (`200`):

```json
{
  "success": true,
  "message": "Handover verified! ₹2,400 released to seller (zehraboutique@okaxis) and ₹100 released to courier (rider.ravi@okaxis).",
  "data": {
    "order": {
      "orderId": "TD-94821",
      "status": "DELIVERED_SETTLED",
      "settlementUtr": "489201948291"
    }
  }
}
```

### POST /api/v1/orders/:orderId/reject

Executes the Fair Split protocol when a buyer rejects an item at the doorstep.

```http
POST /api/v1/orders/TD-94821/reject
Content-Type: application/json

{
  "reason": "Damaged zipper / defect found upon doorstep inspection"
}
```

Response (`200`):

```json
{
  "success": true,
  "message": "Parcel rejected. ₹100 paid to courier, ₹2,400 refunded to buyer. Parcel returning to merchant.",
  "data": {
    "order": {
      "orderId": "TD-94821",
      "status": "REJECTED_AT_DOOR",
      "rejectionReason": "Damaged zipper / defect found upon doorstep inspection"
    }
  }
}
```

---

### GET /api/v1/example

Public sample endpoint. No authentication or database required. Use it to confirm the frontend can reach the backend, then replace it with your own feature.

```bash
curl http://localhost:5000/api/v1/example
```

```json
{
  "success": true,
  "message": "Example data fetched successfully.",
  "data": {
    "message": "Hello from the Express API!",
    "description": "This response proves that your React frontend can reach the backend successfully.",
    "stack": {
      "frontend": "React + Vite + Tailwind CSS",
      "backend": "Express 5",
      "database": "MongoDB + Mongoose",
      "authentication": "JWT stored in an httpOnly cookie",
      "validation": "Zod"
    },
    "checklist": [
      { "id": 1, "label": "Backend is running", "done": true },
      { "id": 2, "label": "Frontend can call the API", "done": true },
      { "id": 3, "label": "Authentication foundation included", "done": true },
      { "id": 4, "label": "Your idea goes here", "done": false }
    ],
    "serverTime": "2026-11-29T12:00:00.000Z"
  }
}
```

### GET /api/v1/example/protected

Returns data only for an authenticated user. Requires a valid session cookie or Bearer token, and requires MongoDB because the user is loaded from the database.

```bash
curl http://localhost:5000/api/v1/example/protected \
  --cookie "token=<jwt>"
```

```json
{
  "success": true,
  "message": "You accessed a protected route.",
  "data": {
    "message": "Hello Ada Lovelace, this response is only visible to authenticated users.",
    "user": {
      "id": "692a1f7c9b1e4a0012a3b456",
      "name": "Ada Lovelace",
      "email": "ada@example.com",
      "role": "user",
      "createdAt": "2026-11-29T11:58:00.000Z",
      "updatedAt": "2026-11-29T11:58:00.000Z"
    },
    "serverTime": "2026-11-29T12:00:00.000Z"
  }
}
```

Errors: `401` when no or invalid token, `503` when MongoDB is unavailable.

### POST /api/v1/auth/register

Create an account. On success the API sets the `token` httpOnly cookie and returns the public user object (never the password hash).

**Request**

```bash
curl -i -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Ada Lovelace",
    "email": "ada@example.com",
    "password": "password123"
  }'
```

| Field | Type | Rules |
| --- | --- | --- |
| `name` | string | 2–60 characters, trimmed |
| `email` | string | Valid email, trimmed and lowercased |
| `password` | string | 8–72 characters |

**Response `201 Created`**

```json
{
  "success": true,
  "message": "Account created successfully.",
  "data": {
    "user": {
      "id": "692a1f7c9b1e4a0012a3b456",
      "name": "Ada Lovelace",
      "email": "ada@example.com",
      "role": "user",
      "createdAt": "2026-11-29T11:58:00.000Z",
      "updatedAt": "2026-11-29T11:58:00.000Z"
    }
  }
}
```

Response headers include:

```http
Set-Cookie: token=<jwt>; Max-Age=604800; Path=/; HttpOnly; SameSite=Lax
```

Errors:

- `422` – validation failed (see [Validation errors](#validation-errors)).
- `409` – an account with this email already exists.
- `503` – database unavailable.

### POST /api/v1/auth/login

Exchange credentials for a session cookie.

**Request**

```bash
curl -i -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "ada@example.com",
    "password": "password123"
  }'
```

**Response `200 OK`**

```json
{
  "success": true,
  "message": "Logged in successfully.",
  "data": {
    "user": {
      "id": "692a1f7c9b1e4a0012a3b456",
      "name": "Ada Lovelace",
      "email": "ada@example.com",
      "role": "user",
      "createdAt": "2026-11-29T11:58:00.000Z",
      "updatedAt": "2026-11-29T11:58:00.000Z"
    }
  }
}
```

Errors:

- `401` – invalid email or password (the message is intentionally generic).
- `422` – missing or invalid fields.
- `429` – too many authentication attempts.
- `503` – database unavailable.

### POST /api/v1/auth/logout

Clear the session cookie. Idempotent: it succeeds even without a token and does not require MongoDB.

```bash
curl -i -X POST http://localhost:5000/api/v1/auth/logout
```

```json
{
  "success": true,
  "message": "Logged out successfully.",
  "data": null
}
```

The response clears the cookie:

```http
Set-Cookie: token=; Path=/; HttpOnly; SameSite=Lax
```

### GET /api/v1/auth/me

Return the currently authenticated user. Used by the frontend to restore a session on page load.

```bash
curl http://localhost:5000/api/v1/auth/me \
  --cookie "token=<jwt>"
```

```json
{
  "success": true,
  "message": "Current user fetched successfully.",
  "data": {
    "user": {
      "id": "692a1f7c9b1e4a0012a3b456",
      "name": "Ada Lovelace",
      "email": "ada@example.com",
      "role": "user",
      "createdAt": "2026-11-29T11:58:00.000Z",
      "updatedAt": "2026-11-29T11:58:00.000Z"
    }
  }
}
```

Errors:

- `401` – no token, invalid token, or the account no longer exists.
- `503` – a token was supplied but MongoDB is unavailable.

> **Why check the token first?** A visitor without a session gets a clean `401` even when MongoDB is down, so the frontend can silently treat them as logged out instead of showing a database error on every page load.

## Authentication flow

1. **Register or log in** with `POST /api/v1/auth/register` or `POST /api/v1/auth/login`.
2. The API signs a JWT containing `sub` (user ID) and `role`, valid for `7d`, and stores it in the `token` httpOnly cookie. JavaScript cannot read it, which protects against XSS token theft.
3. The browser sends the cookie automatically on subsequent requests when Axios uses `withCredentials: true`.
4. **Restore the session** by calling `GET /api/v1/auth/me` on app start. A `401` means "not logged in".
5. **Log out** with `POST /api/v1/auth/logout`, which clears the cookie.

For non-browser clients, use the Bearer header instead of the cookie:

```bash
curl http://localhost:5000/api/v1/auth/me \
  -H "Authorization: Bearer <jwt>"
```

When both are present, the cookie wins.

The bundled frontend stores no tokens in `localStorage`/`sessionStorage`. If you remove authentication, delete the auth routes, controller, service, middleware, validator, `User` model, `utils/token.js`, and the frontend auth pages/provider as described in the README.

## Validation errors

Request bodies are validated with Zod before controllers run. Failures return `422` with one entry per invalid field:

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": [
    { "field": "name", "message": "Name must be at least 2 characters long." },
    { "field": "email", "message": "Please provide a valid email address." },
    { "field": "password", "message": "Password must be at least 8 characters long." }
  ]
}
```

Zod sanitizes accepted input: strings are trimmed and emails are lowercased before the controller sees them.

Malformed JSON returns `400`:

```json
{
  "success": false,
  "message": "Invalid JSON payload."
}
```

Unknown routes return `404`:

```json
{
  "success": false,
  "message": "Route GET /api/v1/does-not-exist not found."
}
```

## Behavior without MongoDB

The API starts even when MongoDB is unreachable, so you can run the frontend and inspect `/api` and `/api/health` before setting up a database. The connection attempt uses a 5-second server-selection timeout, and the failure is logged with a clear reason.

| Endpoint | Without MongoDB |
| --- | --- |
| `GET /api` | `200` |
| `GET /api/health` | `200` with `database.connected: false` |
| `GET /api/v1/example` | `200` |
| `GET /api/v1/example/protected` | `401` without a token, `503` with one |
| `POST /api/v1/auth/register` | `422` for invalid input, otherwise `503` |
| `POST /api/v1/auth/login` | `422` for invalid input, otherwise `503` |
| `POST /api/v1/auth/logout` | `200` |
| `GET /api/v1/auth/me` | `401` without a token, `503` with one |

A `503` looks like:

```json
{
  "success": false,
  "message": "Database is unavailable. Start MongoDB or check MONGODB_URI, then try again."
}
```

Start MongoDB locally or point `MONGODB_URI` at a MongoDB Atlas cluster and restart the backend to enable database features.