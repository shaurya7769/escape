# Escape Skate Platform — Production Deployment Guide

Escape is a premium, full-stack B&W coaching and social platform for skate academies, featuring trick progression tracking, a dynamic session calendar, and secure real-time OTP authentication.

This guide covers everything required to deploy the fully polished, production-ready system to **Vercel** (Frontend) and **Render** (Backend).

---

## 🏗️ Architecture

- **Frontend:** React 18, Vite, TanStack Query, Zustand, Recharts, React Big Calendar
- **Backend:** Node.js, Express, PostgreSQL (via Supabase), Resend.io for Email, JWT Auth
- **Database:** Supabase PostgreSQL

---

## 🔑 1. Environment Configuration

### Frontend (`frontend/.env`)
Create an `.env` file in the `frontend` folder with the following contents:
```env
# Change this to your deployed Render URL once hosted (e.g. https://your-backend.onrender.com/api)
VITE_API_URL=http://localhost:5000/api
```

### Backend (`backend/.env`)
Create an `.env` file in the `backend` folder containing securely fetched keys:
```env
PORT=5000
NODE_ENV=production

# Supabase Production Keys
DATABASE_URL="postgres://postgres.xxxxx:password@aws-0-eu-central-1.pooler.supabase.com:6543/postgres"
SUPABASE_URL="https://xxxxxx.supabase.co"
SUPABASE_ANON_KEY="xxxxx"
SUPABASE_SERVICE_KEY="xxxxx"

# Resend.io Email Key (Required for 2FA OTP)
# Sign up at https://resend.com/ and create an API Key
RESEND_API_KEY="re_XXXXXXXXXXXXXX"

# JWT Auth Secret
JWT_SECRET="YOUR_SUPER_SECURE_JWT_SECRET_STRING!"

# File Upload Settings
MAX_FILE_SIZE=15728640
ALLOWED_FILE_TYPES="image/jpeg,image/png,image/gif,video/mp4"
```

---

## 🚀 2. Local Setup & Database Migration

1. **Install Dependencies:**
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```

2. **Run the Final Migrations:**
   You **must** run the migration scripts to initialize the tables (`follows`, `conversations`, `messages`) and updated schemas.
   ```bash
   cd backend
   node scripts/migrate_social.js
   ```

3. **Start Local Development:**
   - Term 1: `cd backend && npm run dev`
   - Term 2: `cd frontend && npm run dev`

---

## 🌐 3. Deployment Instructions

### Deploying the Backend on Render
1. Push your full repository to GitHub.
2. In [Render](https://dashboard.render.com/), create a new **Web Service**.
3. Link your repository.
4. Render Configuration:
   - **Root Directory:** `backend`
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Click **Advanced** and add all the environment variables from your `backend/.env` file.
6. Click **Create Web Service**.

### Deploying the Frontend on Vercel
1. In [Vercel](https://vercel.com/), create a new **Project** and import your repository.
2. Vercel Configuration:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add Environment Variable:
   - `VITE_API_URL` = `https://<YOUR-RENDER-BACKEND-URL>.onrender.com/api`
4. Click **Deploy**.

---

## 🔥 4. Post-Deployment Verification

Once your platform is live, perform the following end-to-end check:

1. **Registration:** Head to `/login` and create a Student account. Select a home skatepark.
2. **OTP Check:** Check your email (via Resend) for the 6-digit one-time password and enter it on the animated OTP screen.
3. **Session Analytics:** As an admin, check `users` and `analytics` to ensure charts reflect the new account.
4. **Follows & DMs:** Search for another user on the Search Tab, view their Public Profile, Follow them, and send a Direct Message. Go to the Messages tab to verify real-time thread communication.
5. **Feed Media:** Post an image or video to the global feed and Like/Comment on it.

Your premium Escape platform is now live and fully operational! 🛹
