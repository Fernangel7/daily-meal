# 🍽️ Daily Meal — University Food Ordering & Campus Dining API

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-green.svg)](https://nodejs.org/)
[![Fastify](https://img.shields.io/badge/Fastify-5.x-black.svg)](https://fastify.dev/)
[![SQLite](https://img.shields.io/badge/SQLite-better--sqlite3-blue.svg)](https://github.com/WiseLibs/better-sqlite3)

**Daily Meal** is a full-stack university food ordering platform built with **Fastify**, **SQLite (`better-sqlite3`)**, and a lightweight **vanilla HTML/CSS/JS** web client. It enables students, faculty, and campus stores to manage menus, place orders, generate & verify QR pickup codes, leave reviews, and track store metrics.

---

## ✨ Features

- 🔐 **Authentication & RBAC** — JWT-based auth (`@fastify/jwt`) with `bcryptjs` password hashing and role-based authorization middleware.
- 🏫 **Multi-Campus & Store Management** — Manage university campuses, campus stores, categories, and product catalogs.
- 🛒 **Order Lifecycle** — End-to-end order creation, status tracking, and pickup verification.
- 📱 **QR Code Pickup** — Automatic QR code generation (`qrcode`) and validation for fast, contactless order pickup.
- ⭐ **Reviews & Ratings** — Customer reviews and ratings for campus stores and meals.
- 📊 **Metrics & Analytics** — Store and platform-level metrics endpoints.
- 📖 **Interactive API Docs** — Built-in Swagger / OpenAPI UI via `@fastify/swagger` and `@fastify/swagger-ui`.
- 🖥️ **Web Client** — Static frontend served directly from `frontend/`.

---

## 🗂️ Project Structure

```text
daily-meal/
├── data/                   # SQLite database files (gitignored)
├── docs/                   # API & Database documentation + schema viewer
│   ├── API_DOCUMENTATION.md
│   ├── DATABASE_SCHEMA.md
│   └── schema_viewer.html
├── frontend/               # Web client UI (HTML, CSS, JS)
├── src/
│   ├── config/             # Environment & constants
│   ├── db/                 # SQLite connection, schema.sql, migrate & seed scripts
│   ├── middlewares/        # Role/auth middlewares
│   ├── modules/            # Feature modules (auth, users, campuses, stores, categories, products, orders, qr, reviews, metrics)
│   ├── plugins/            # Fastify plugins (cors, jwt, swagger, error-handler)
│   ├── utils/              # Password, QR, response, and time helpers
│   ├── app.js              # Fastify app setup
│   └── server.js           # Server entrypoint
├── .env.example            # Example environment variables
├── LICENSE                 # MIT License
└── package.json
```

---

## 🚀 Getting Started

### 1. Clone & Install

```bash
git clone https://github.com/Fernangel7/daily-meal.git
cd daily-meal
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your preferred port, JWT secret, and database path.

### 3. Migrate & Seed the Database

```bash
npm run migrate
npm run seed
```

### 4. Start the Server

```bash
npm start
```

Once running, visit:
- **Web App**: `http://localhost:3000`
- **Swagger UI**: `http://localhost:3000/docs` (or configured docs route)

---

## 📚 Documentation

- [API Documentation](docs/API_DOCUMENTATION.md)
- [Database Schema](docs/DATABASE_SCHEMA.md)
- [Interactive Schema Viewer](docs/schema_viewer.html)

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
