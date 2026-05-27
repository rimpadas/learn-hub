# Learn Hub — Documentation

## Project Overview

Learn Hub is a small learning platform built with Next.js (App Router), TypeScript, React and MongoDB. It includes demo courses with video, reading and quiz lessons, certificate generation, role-based previews, and an auth system with signup/login, forgot/reset flows.

## Features

- Signup with password hashing (MongoDB)
- Login: DB-backed or static/demo mode controlled by `USE_STATIC_LOGIN`
- Role-based access: `admin`, `student` (enrolled), and guest preview (first two lessons)
- Video lessons with auto-progress (marks complete when watched >= 90%)
- Reading lessons (opens in iframe) and Quiz lessons
- Certificate preview and SVG/PNG download
- Forgot / Reset password (returns reset link; email sending currently disabled)
- Debug endpoint for production environment diagnostics

## Tech Stack

- Next.js (App Router)
- React + TypeScript
- MongoDB + Mongoose
- bcryptjs (password hashing)
- jsonwebtoken (JWT)
- Tailwind CSS

## Quickstart

Prerequisites:
- Node.js (>=18 recommended)
- pnpm / yarn / npm
- MongoDB instance (Atlas or local) if using DB-backed login

Install and run locally:

```bash
# install dependencies (choose one)
pnpm install
# or
yarn install
# or
npm install

# start dev server
pnpm dev
# or
yarn dev
# or
npm run dev
```

Open http://localhost:3000

## Environment Variables

Copy `.env.local.example` and fill values, or set them in your deployment platform.

- `MONGODB_URI` — MongoDB connection string (required for DB-backed signup/login and persisting users)
- `JWT_SECRET` — secret used to sign JWTs
- `NEXT_PUBLIC_BASE_URL` — base URL for links (used in reset links)
- `USE_STATIC_LOGIN` — optional; set to `true` to enable demo/static login that does not require MongoDB (useful in production if DB is not available). Default DB-backed when not set or `false`.

See [.env.local.example](.env.local.example) for a template.

## Authentication

Files:
- Signup route: [app/api/auth/signup/route.ts](app/api/auth/signup/route.ts)
- Login route: [app/api/auth/login/route.ts](app/api/auth/login/route.ts)
- Forgot password: [app/api/auth/forgot-password/route.ts](app/api/auth/forgot-password/route.ts)
- Reset password: [app/api/auth/reset-password/route.ts](app/api/auth/reset-password/route.ts)
- Client context: [lib/auth-context.tsx](lib/auth-context.tsx)

Behavior notes:
- By default the login is DB-backed: the API connects to MongoDB, verifies the provided password with bcrypt, and returns a signed JWT plus the user object (password omitted).
- If `USE_STATIC_LOGIN=true`, the login endpoint returns a demo user and a JWT without touching the database. This is intended as a fallback for deployments without DB connectivity.
- The forgot-password route currently generates a short-lived JWT reset token and returns the reset link in the response (email sending was disabled due to dependency issues). You can re-enable email sending later by providing SMTP details and installing/adjusting mailer code.

## API Endpoints

- `POST /api/auth/signup` — create a new user (saves to MongoDB)
- `POST /api/auth/login` — login (DB-backed unless `USE_STATIC_LOGIN=true`)
- `POST /api/auth/forgot-password` — request reset link (returns link)
- `POST /api/auth/reset-password` — submit new password using token
- `GET /api/debug` — debug endpoint (reports masked env presence and attempts DB connection)
- `GET /api/test` — lightweight DB connection test endpoint
- Courses API: [app/api/courses/route.ts](app/api/courses/route.ts) and [app/api/courses/[id]/route.ts](app/api/courses/[id]/route.ts)

## Frontend

Key files:
- Course detail and syllabus: [app/(app)/courses/[id]/page.tsx](app/(app)/courses/[id]/page.tsx)
- Course card: [components/course-card.tsx](components/course-card.tsx)
- Certificate modal: [components/certificate.tsx](components/certificate.tsx)
- UI components: [components/ui](components/ui)
- Demo reading HTML: [public/demo/reading-sample.html](public/demo/reading-sample.html)

Behavior notes:
- Video lessons use the HTML5 video element; progress is tracked and lessons are marked complete automatically when watch percentage >= 90%.
- Reading lessons open the demo HTML in an iframe and are marked complete on open.
- Quiz lessons use a local `Quiz` component that marks completion on success.
- The client stores the JWT and user in `localStorage` via `lib/auth-context.tsx` (consider switching to HttpOnly cookies for production security).

## Database Seeding (optional)

If you want test users in MongoDB, create a small seed script (example):

```js
// scripts/seed.js
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import User from '../models/User'

async function main(){
  await mongoose.connect(process.env.MONGODB_URI)
  const password = await bcrypt.hash('password123', 10)
  await User.create({ name: 'Test Student', email: 'student@example.com', password })
  await User.create({ name: 'Admin User', email: 'admin@example.com', password, role: 'admin' })
  console.log('Seeded users')
  process.exit(0)
}
main()
```

Run:

```bash
node scripts/seed.js
```

Adjust paths as needed. This is optional — the app also supports `USE_STATIC_LOGIN` demo mode.

## Deployment Tips

- On Vercel, set `MONGODB_URI`, `JWT_SECRET`, and `NEXT_PUBLIC_BASE_URL` in Project Settings -> Environment Variables.
- If you prefer not to rely on a DB for login, set `USE_STATIC_LOGIN=true` in production to enable the demo login behavior.
- If you enable DB-backed login, ensure your Atlas cluster allows connections from Vercel (or remove IP restrictions) and that `MONGODB_URI` is correct.
- Use the `/api/debug` endpoint after deployment to quickly check whether environment variables are present and whether the app can connect to the DB.

## Notes & Known Issues

- Email sending for password reset was disabled due to a dependency conflict when installing `nodemailer` (peer dependency conflict with `date-fns` / `react-day-picker`). For now the reset endpoint returns the reset link directly.
- User progress and enrollments are primarily stored in-memory in the frontend for demos. Persisting lesson progress and enrollments to the DB is planned.
- Auth tokens are stored in `localStorage` currently — migrating to HttpOnly cookies with refresh tokens is recommended for production.

## Contributing

Fork, create a branch, and open a PR. Please run lint/tests (if added) and keep changes focused.

## Useful Files

- [app/api/auth/login/route.ts](app/api/auth/login/route.ts)
- [app/api/auth/signup/route.ts](app/api/auth/signup/route.ts)
- [app/(app)/courses/[id]/page.tsx](app/(app)/courses/[id]/page.tsx)
- [lib/db.ts](lib/db.ts)
- [models/User.ts](models/User.ts)
- [.env.local.example](.env.local.example)

---

If you want, I can also:
- Add an automated `scripts/seed.js` file to the repo and wire a `pnpm run seed` command.
- Add a short `SECURITY.md` or `DEPLOY.md` with Vercel-specific steps.

Tell me which of those you'd like next.