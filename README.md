# Project Management & Task Tracking (MERN)

## Stack
- Backend: Node.js + Express + MongoDB (Mongoose)
- Frontend: React + Vite + TypeScript + Tailwind
- State: Client-side auth context (basic), API via axios

## Roles
- Admin (seeded): `admin@gmail.com` / `admin`
- Project Manager
- Developer

## App Flow
- Sign in as Admin → create Managers.
- Manager → create Developers, create projects for developers, assign tasks to them, see overview.
- Developer → sees assigned tasks and can change status (Pending/Working/Completed).

## Backend
- Auth: `/api/auth/signup`, `/api/auth/signin` (admin seeded automatically).
- Users: `/api/users` (list/delete/update). *Note: role guards currently relaxed.*
- Projects: `/api/projects` (CRUD).
- Tasks: `/api/tasks` (CRUD, status updates).
- Dashboard summary: `/api/dashboard/summary`.

Run backend:
```
cd backend
npm install
npm start
```
Configure `.env` from `env.sample` (set `MONGO_URI`, `PORT`, `JWT_SECRET` if re-enabling JWT).

## Frontend
- Located in `frontend/`
- Routes: `/login`, `/dashboard` (protected in UI via auth context).
- Manager can add projects and assign tasks; developer can update task status.

Run frontend:
```
cd frontend
npm install
npm run dev
```
Set `VITE_API_BASE_URL` in `frontend/.env.local` (default `http://localhost:5000/api`).

## Notes / Next Steps
- For tighter security, re-enable JWT + role middleware on the backend.
- Add toasts for feedback, pagination on lists, and activity logs for task changes.

