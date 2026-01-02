# Project Management API (Node.js + Express + MongoDB)

Production-ready REST API supporting auth, projects, tasks, users, and RBAC.

## Stack
- Node.js + Express + TypeScript
- MongoDB + Mongoose
- JWT auth, bcrypt password hashing
- Joi validation, Helmet, CORS, Morgan

## Quick Start
1) Copy `env.sample` to `.env` and set values.
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/project_mgmt
JWT_SECRET=change_me
JWT_EXPIRES_IN=1d
```
2) Install deps & run:
```
npm install
npm run dev
```
API lives at `http://localhost:5000/api`.

## Roles
- `admin`, `project_manager`, `developer`
- Access enforced via `requireAuth` + `requireRole`.

## Core Routes
- `POST /api/auth/signup` – name, email, phone, password, role
- `POST /api/auth/signin` – emailOrPhone, password
- Projects (`/api/projects`) – CRUD, PM/Admin restricted for write
- Tasks (`/api/tasks`) – create/delete PM/Admin; developers can update status only
- Users (`/api/users`) – admin only list/update/delete

## Validation & Errors
- Joi schemas per resource; consistent JSON error payloads.

## Activity Log
- Tasks capture `activityLog` entries for create/update/status changes.

