# 🛹 Skate CMS & Social Platform

Production-ready MVP for skate academies with an integrated real-time "Instagram-style" social feed.

## 🚀 One-Click Hosting (The "Final Boss" Setup)

Follow these 3 steps to go live for **FREE**.

### 1. Push to Your GitHub
Create a new **private** repository on GitHub, then run:

```bash
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git branch -M main
git push -u origin main
```

### 2. Deploy Frontend (Vercel)
- Connect your GitHub repo to [Vercel](https://vercel.com).
- **Settings:** Set "Root Directory" to `frontend`.
- Vercel auto-deploys your React app + social feed.

### 3. Deploy Backend (Render)
- Connect your GitHub repo to [Render](https://render.com).
- Connect via the **"Blueprints"** tab (using the `render.yaml` at the root).
- **Settings:** Add your `DATABASE_URL` from Supabase to the Environment Variables.

---

## 🛠 Features
- **Real-Time Social Feed**: Instagram-like vertical feed for skate clips.
- **Role-Based Dashboards**: Specialized views for Admins, Coaches, and Students.
- **Verified Tricks**: Social posts can be linked directly to your landing "Mastered" status in the CMS.
- **Modern UI**: Dark-mode premium design with gold accents.

## 📦 Project Structure
- `/frontend`: React + Vite + Zustand + TanStack Query.
- `/backend`: Node.js + Express + Postgres (Supabase).
- `/database`: All SQL migrations (CMS + Social V2).

---

Built with ❤️ for the global skate community.
