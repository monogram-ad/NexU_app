# NEXU ERP (Local SQLite Edition)

<p align="center">
  <img src="./NEXU.png" alt="NEXU Logo" width="200" />
</p>

NEXU is a role-based college ERP web app for students and teachers.
The project now runs fully on a local Node.js + SQLite backend (no Supabase required).

## Project Status

This project is currently in active development.

## What It Includes

- Username + email based authentication
- Role-based access
  - Student: dashboard, attendance view, resources, matrix channels
  - Teacher: dashboard, attendance marking, resource upload, matrix channels
- Subject-wise attendance tracking (`Physics`, `Chemistry`, `Maths`)
- Branch-wise resources (`AIML`, `IIOT`, `CSE`)
- Notes and assignments split in the student resources page
- Assignment deadlines with calendar view + hover deadline preview
- Matrix-style channel messaging (Announcements, Faculty Desk, Project Groups)
- Modern black ERP-style UI and animated module cards

## Tech Stack

- Frontend: React + Vite + React Router
- Data fetching/cache: TanStack Query
- Backend: Node.js + Express
- Database: SQLite via `node:sqlite`
- Security headers: Helmet

## Project Structure

- `src/` React app
- `server.js` Express API + SQLite schema/bootstrap + static file serving
- `data/nexu.db` SQLite database file (auto-created)

## API Overview

Main API groups served from `server.js`:

- `/api/auth/*` signup, signin, session, signout
- `/api/profiles/*` profile lookup and student list
- `/api/attendance/*` student attendance fetch + teacher upsert
- `/api/resources` notes/assignment create + list by branch
- `/api/submissions` student submissions
- `/api/channels/*` channel list and channel messages

## Getting Started

## 1. Install

```bash
npm install
```

## 2. Run in Development

You need both servers running:

Terminal 1 (API server on `3000`):
```bash
npm start
```

Terminal 2 (Vite dev server, usually `5173`):
```bash
npm run dev
```

Vite proxies `/api` requests to `http://localhost:3000`.

## 3. Production Build

```bash
npm run build
npm start
```

Open: `http://localhost:3000`

## Default Database Behavior

On server start, `server.js` will automatically:

- create required tables if missing
- add missing migration columns (for example `username`, `deadline`)
- create default channels

No manual SQL setup is required for normal local use.

## Notes

- Uploaded files are currently stored as data URLs in SQLite through the API.
- Session is local and tied to browser storage key: `nexu_session_token`.
- If UI chunks look stale after updates, do a hard refresh (`Ctrl+Shift+R`).
