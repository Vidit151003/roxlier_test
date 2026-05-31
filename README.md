Store Rating Platform

A multi-role web app where users browse and rate stores, owners monitor their store's feedback, and admins manage users and stores from a central dashboard. Built with NestJS (backend) and React + Vite (frontend), PostgreSQL for storage, JWT for auth.

---

Running locally

Make sure PostgreSQL is running and a database called `store_rating` exists. The default connection is `postgres:postgres@localhost:5432`. Adjust `backend/.env` if your setup differs.

Backend:

    cd backend
    npm install
    npm run start:dev

Frontend (separate terminal):

    cd frontend
    npm install
    npm run dev

The backend seeds an admin account on first boot: `admin@example.com` / `Admin@123`.
Frontend runs at http://localhost:5173, backend at http://localhost:3001.

---

Project structure

    backend/src/
      auth/        JWT login/signup, roles guard
      users/       CRUD (admin), password update (self)
      stores/      Store listing with ratings, admin create
      ratings/     Submit and update ratings
      admin/       Platform stats endpoint
      seed.ts      Creates the default admin on startup

    frontend/src/
      pages/       One file per route/view
      components/  SortTable (shared sortable table)
      api.js       All axios calls in one place
      auth.jsx     Auth context + localStorage session

Roles: `admin`, `user`, `store_owner`. Each role lands on a different dashboard after login.
