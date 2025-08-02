# 🎬 Movie Explorer Backend API

A Node.js backend project that fetches movies from TMDB, stores in MongoDB, and exposes REST APIs with user authentication.

## 🚀 Features

- Fetch & seed movies from TMDB API
- Stores genres and cast in MongoDB
- Search, filter by genre, and paginate movies
- Secure JWT-based authentication (Register, Login, Logout)
- Fallback JSON file support if TMDB rate-limits
- Modular MVC structure

## 📁 Folder Structure

```
src/
├── configs/
├── controllers/
├── middlewares/
├── models/
├── routes/
├── services/
├── utils/
├── app.js
└── server.js
```

## 🔐 Authentication

| Endpoint             | Method | Description               | Protected |
|----------------------|--------|---------------------------|-----------|
| `/api/auth/register` | POST   | Register new user         | ❌        |
| `/api/auth/login`    | POST   | Login user                | ❌        |
| `/api/auth/logout`   | POST   | Logout user (dummy route) | ❌        |

## 🎥 Movie Routes

| Endpoint                | Method | Description                        | Protected |
|-------------------------|--------|------------------------------------|-----------|
| `/api/movies/seed`      | POST   | Seed movies from TMDB              | ✅        |
| `/api/movies`           | GET    | Get movies (search, genre, paged)  | ❌        |
| `/api/movies/:id`       | GET    | Get movie by ID (with cast/genre)  | ❌        |

## 🔍 Query Parameters

**GET `/api/movies`**

| Param   | Type   | Description             |
|---------|--------|-------------------------|
| `page`  | Number | Page number (default 1) |
| `limit` | Number | Items per page (default 10) |
| `search`| String | Title search            |
| `genre` | String | Genre ObjectId          |

## 🧪 Postman Testing Guide

1. Register → `POST /api/auth/register`
2. Login → Copy JWT from `POST /api/auth/login`
3. Add JWT as **Bearer Token** in Postman Headers
4. Call `POST /api/movies/seed`
5. Test `GET /api/movies` and `GET /api/movies/:id`

## 🧱 Environment Variables

Create `.env` file based on `.env.example`

## 🧠 Author

Made by **Nitin Kumar** — Software Engineer

## 🏁 Setup Instructions

```bash
git clone https://github.com/your-username/movie-explorer-backend
cd movie-explorer-backend
npm install
cp .env.example .env  # fill in values
npm run dev
```
