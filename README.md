# MERN Full Stack Development Exercises

This repository contains my completed MERN Full Stack Development exercises, including backend REST APIs, JWT cookie-based authentication, role-based access control, and a React frontend.

## Live Deployments

- **Frontend (Vercel):**  https://mern-fsd-ivory.vercel.app/login
- **Backend API (Render):**  https://mern-fsd-bank-requests.onrender.com/

## Repository Structure

| Folder | Description | Tech Stack |
| :--- | :--- | :--- |
| `01-MERN-USER-MANAGEMENT-EXERCISE` | User Management CRUD REST API with validation and centralized error handling | Node.js, Express, MongoDB, Mongoose, bcryptjs |
| `02-MERN-JWT-AUTH-EXERCISE` | JWT Authentication using `httpOnly` cookies and role-based authorization | Node.js, Express, MongoDB, JWT, cookie-parser |
| `03-MERN-USER-REQUEST-EXERCISE` | Bank Loan Request Management API with user/admin lifecycle and cascade delete | Node.js, Express, MongoDB, Mongoose, JWT |
| `04-MERN-AUTH-FRONTEND-EXERCISE` | React Authentication Frontend connected to the Render backend via Vercel rewrites | React, Vite, React Router, Axios |

## Local Setup

1. Navigate into any exercise directory (`01` through `04`).
2. Install dependencies using `npm install`.
3. For Exercises `01` to `03`, configure your local `.env` file (`PORT`, `MONGO_URI`, `NODE_ENV`, `JWT_SECRET`, `JWT_EXPIRES_IN`) and run `npm start`.
4. For Exercise `04`, run `npm run dev` to start the Vite development server.
