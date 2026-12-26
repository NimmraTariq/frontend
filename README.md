# IndoFriendly Web Frontend

Modern **React + Vite + Tailwind CSS v4** web application connected to the IndoFriendly REST API (`d:\PWSfinal\backend`).

## Features
- **Auth & Silent Refresh:** Register (`STUDENT`), Login, automatic single-flight JWT refresh token rotation on `401`, Logout, and live API/DB health indicator.
- **Role-Based Workspaces:** Separate navigation and protected routes for **International Student** and **Admin**.
- **Student Features:**
  - **AI Translator Chat** (`/translator`): multi-turn sessions CRUD, language pair & mode switcher (`Casual`, `Formal`, `Culture Buddy`), cultural notes, copy button.
  - **Ask AI & History** (`/assistant`): single-turn language/culture Q&A, searchable/filterable history, personal note editor, delete confirmation, UTF-8 `.txt` export download.
  - **Local Guide** (`/guide`): category chips with live `place_count`, keyword search, price & M:N tag filtering, detail modal with media thumbnails, bookmark toggle.
  - **Saved Bookmarks** (`/bookmarks`): full CRUDS with personal notes.
- **Admin Features:**
  - **Manage Places** (`/admin/places`): full CRUDS with M:N tag multi-select and field-level `422` validation display.
  - **Categories & Tags** (`/admin/taxonomy`): full CRUDS with `RESTRICT` / `CASCADE` feedback.
  - **Media Library** (`/admin/media`): Multer drag-and-drop image upload (JPEG/PNG/WEBP ≤ 5 MB) to Supabase Storage, gallery, delete.

## Local Setup

```bash
npm install
cp .env.example .env
# Edit VITE_API_BASE_URL if backend is not on http://localhost:3000
npm run dev
```

## Deploy to Vercel
1. Push `frontend` to GitHub (or import with Root Directory = `frontend`).
2. Add Environment Variable: `VITE_API_BASE_URL=https://<your-backend-project>.vercel.app`
3. Deploy — `vercel.json` handles SPA route rewrites automatically.
