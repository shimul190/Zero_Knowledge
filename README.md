# Zero_Knowledge

## ImpactLink — Full-Stack (Frontend + Backend)

VS Code diye open kore run korar jonno ready project structure.

## Folder Structure
- `frontend/` — Vite + React + TypeScript + Tailwind CSS + Recharts + Lucide Icons
- `backend/` — Node.js + Express.js REST API

## Requirements and saved data
- Install Node.js 22.5 or newer.
- The backend stores submissions in `backend/data/impactlink.sqlite`. This SQLite database survives server restarts and is excluded from Git.
- Requests, campaigns, volunteers, resources, emergencies, coalitions, tasks, distributions, notifications, and workspace settings use the backend API.

## How to Run in VS Code

1. Extract this ZIP file and open the `impactlink-fullstack` folder in **VS Code**.
2. Open **two terminals** in VS Code (`Ctrl + Shift + ~`).

### Terminal 1 — Start Backend (Express API)
```bash
cd backend
npm install
npm start
```
Backend will run on: `http://localhost:5000` (health check: `http://localhost:5000/api/health`).

### Terminal 2 — Start Frontend (Vite + React)
```bash
cd frontend
npm install
npm run dev
```
Frontend will run on: `http://localhost:5173`.
Vite proxy is already configured so `/api/*` requests automatically connect to the backend!
