# MERN Full Stack Development Exercises

A collection of five full-stack web engineering exercises covering REST API design, JWT authentication, role-based access control, React integration, and end-to-end cloud deployment.

## Live Deployments

- **Frontend - EXERCISE 4 (Vercel):**  https://mern-fsd-ivory.vercel.app/login
- **Backend API - EXERCISE 3 (Render):** [https://onrender.com](https://mern-fsd-bank-requests.onrender.com/
- **Frontend - EXERCISE 5 (Vercel):**  https://mern-request-workflow.vercel.app/login
- **Backend API - EXERCISE 5 (Render):** [[https://onrender.com](https://mern-fsd-bank-requests.onrender.com/](https://mern-fsd-request-workflow.onrender.com/)


## Exercises Overview

1. **01-MERN-USER-MANAGEMENT-EXERCISE** — Layered REST API for user CRUD operations with Mongoose schema validation, bcrypt password hashing, and centralized error handling (`Node.js`, `Express`, `MongoDB`, `Mongoose`, `bcryptjs`).
2. **02-MERN-JWT-AUTH-EXERCISE** — Cookie-based authentication using `httpOnly` JWT tokens, protected route middleware, and `USER`/`ADMIN` role authorization (`jsonwebtoken`, `cookie-parser`).
3. **03-MERN-USER-REQUEST-EXERCISE** — Loan request management API supporting ownership enforcement, status transitions, and cascade deletion.
4. **04-MERN-AUTH-FRONTEND-EXERCISE** — Single-page React client with protected routes, public-only routes, session restoration, and Axios API integration (`React`, `Vite`, `React Router`, `Axios`).
5. **05-MERN-REQUEST-WORKFLOW-EXERCISE** — End-to-end loan workflow app featuring `DRAFT`, `PENDING`, `APPROVED`, `REJECTED`, and `CANCELLED` lifecycle states, soft deletes (`isDeleted`), stale-screen `409` handling, and deployment across MongoDB Atlas, Render, and Vercel.

## Local Setup

1. Clone this repository and open any exercise folder (`01` through `05`).
2. For backend folders (or `05-MERN-REQUEST-WORKFLOW-EXERCISE/server`), run `npm install`, create a `.env` file (`PORT`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `NODE_ENV`), and start with `npm start`.
3. For frontend folders (or `05-MERN-REQUEST-WORKFLOW-EXERCISE/client`), run `npm install` and start the Vite dev server with `npm run dev`.
