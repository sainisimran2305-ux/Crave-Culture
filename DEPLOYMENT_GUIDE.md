# Crave Culture Café & Kitchen — Deployment Guide
**Frontend Hosting:** Cloudflare Pages (React + Vite)  
**Backend Hosting:** Render (Node.js + Express)  
**Database:** MongoDB Atlas

---

## Project Structure

```
stitch_crave_caf_website/
├── backend/                  # Node.js + Express + Mongoose REST API
│   ├── src/
│   │   ├── config/           # env loader & MongoDB Atlas connection
│   │   ├── controllers/      # Auth, Menu, Orders, Content & Admin logic
│   │   ├── middleware/       # JWT auth, admin guard, error handler
│   │   ├── models/           # Mongoose schemas (User, MenuItem, Order, etc.)
│   │   ├── routes/           # Express API routers (/api/auth, /api/menu, /api/orders, /api/...)
│   │   ├── seed/             # Idempotent database seeder (39 dishes, 6 cuisines, blogs, gallery)
│   │   └── server.js         # Express entry point
│   └── package.json
├── frontend/                 # React + Vite + Tailwind CSS SPA
│   ├── public/_redirects     # Cloudflare Pages SPA fallback (`/* /index.html 200`)
│   ├── src/
│   │   ├── components/       # Header, Footer, CartDrawer, Layout
│   │   ├── context/          # AuthContext, CartContext
│   │   ├── pages/            # All 11 pages matching Stitch UI
│   │   └── services/         # Fetch API client (`VITE_API_URL`)
│   └── package.json
├── 1.env                     # Local master credentials file (git-ignored)
├── .gitignore                # Excludes 1.env, .env*, node_modules, dist
└── DEPLOYMENT_GUIDE.md       # This guide
```

---

## Step 1: Prepare MongoDB Atlas Network Access

1. Log in to [MongoDB Atlas](https://cloud.mongodb.com/).
2. Go to **Security → Network Access → Add IP Address**.
3. Select **Allow Access from Anywhere (`0.0.0.0/0`)** so Render's dynamic outbound IPs can connect to your cluster.
4. Ensure your database user (`2505301043_db_user`) has **Read and write to any database** permissions.
5. Copy `MONGODB_URI` from `1.env`.

---

## Step 2: Push Code to GitHub

1. Verify `1.env` is **not** tracked by Git (`.gitignore` already ignores `1.env`, `.env`, `node_modules/`, and `dist/`):
   ```bash
   git init
   git status
   ```
   Confirm `1.env` does **not** appear in untracked/staged files.
2. Commit and push your repository to GitHub:
   ```bash
   git add .
   git commit -m "Initial full-stack Crave Culture Café app"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```

---

## Step 3: Deploy Backend on Render

1. Log in to [Render](https://dashboard.render.com/).
2. Click **New + → Web Service** and connect your GitHub repository.
3. Configure the Web Service settings:
   - **Name:** `crave-culture-api`
   - **Root Directory:** `backend`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
4. Add **Environment Variables** in Render (copy values from `1.env`):
   | Key | Value |
   | --- | --- |
   | `NODE_ENV` | `production` |
   | `PORT` | `5000` |
   | `MONGODB_URI` | `mongodb+srv://2505301043_db_user:4M3JFqyaiaGrjDGt@cluster0.zjf5twk.mongodb.net/crave_culture?retryWrites=true&w=majority` |
   | `MONGODB_DB_NAME` | `crave_culture` |
   | `JWT_SECRET` | *(copy from `1.env` or generate a 64-char secret)* |
   | `JWT_EXPIRES_IN` | `7d` |
   | `ADMIN_EMAIL` | `admin@craveculture.in` |
   | `ADMIN_PASSWORD` | `CraveAdmin@2026` |
   | `ADMIN_NAME` | `Crave Culture Admin` |
   | `FRONTEND_URL` | `https://crave-culture.pages.dev` *(update after Step 4)* |
   | `ALLOWED_ORIGINS` | `https://crave-culture.pages.dev` *(comma-separated if using custom domain)* |
5. Click **Create Web Service**.
6. Once deployed, copy your Render backend URL, e.g.:
   `https://crave-culture-api.onrender.com`
7. Verify the health endpoint in your browser:
   `https://crave-culture-api.onrender.com/api/health`  
   Expected JSON: `{"status":"ok","service":"crave-culture-api",...}`

> **Note:** On server boot, `server.js` automatically connects to MongoDB Atlas and runs `seedDatabase()` idempotently if collections are empty (seeding all 6 cuisines, 39 dishes, 6 blog articles, 12 gallery photos, testimonials, and the admin account).

---

## Step 4: Deploy Frontend on Cloudflare Pages

1. Log in to the [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages → Create → Pages → Connect to Git**.
2. Select your GitHub repository.
3. Configure the **Build Settings**:
   - **Framework preset:** `Vite` (or `None`)
   - **Root directory (Path):** `frontend`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Add **Environment Variables** (Production & Preview):
   | Key | Value |
   | --- | --- |
   | `VITE_API_URL` | `https://crave-culture-api.onrender.com/api` *(use your exact Render URL + `/api`)* |
   | `NODE_VERSION` | `20` |
5. Click **Save and Deploy**.
6. Cloudflare Pages builds `frontend/dist` (including `frontend/public/_redirects` for React Router SPA deep links) and gives you a live URL such as:
   `https://crave-culture.pages.dev`

---

## Step 5: Connect Frontend & Backend (CORS Sync)

1. Go back to **Render Dashboard → `crave-culture-api` → Environment**.
2. Update `FRONTEND_URL` and `ALLOWED_ORIGINS` with your exact Cloudflare Pages URL (plus your custom domain if attached, comma-separated with no trailing slash):
   ```env
   FRONTEND_URL=https://crave-culture.pages.dev
   ALLOWED_ORIGINS=https://crave-culture.pages.dev,https://www.yourdomain.com
   ```
3. Save changes on Render (this triggers an automatic redeploy).

> **Important:** Vite bakes `VITE_API_URL` into the static bundle at build time. If you ever change your Render URL, update `VITE_API_URL` in Cloudflare Pages and trigger **Retry deployment**.

---

## Step 6: Verify Full-Stack Connection

1. Open your Cloudflare Pages URL (`https://crave-culture.pages.dev`).
2. Confirm **Popular Dishes** and **Six Kitchens** load from MongoDB.
3. Navigate to **Our Menu**, select a customisation, add dishes to the Cart Drawer, and click **Proceed to Checkout**.
4. Place a test order on **Order Online** and confirm you receive a live `CC-XXXXXX` Order ID; look it up in the Order Tracker.
5. Open **Sign In → Admin Console**, log in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `1.env`, and confirm the new order appears in **Café Operations** with live KPIs and status controls.
6. Test **Contact Us**, **Newsletter Subscription**, **Blog**, **Gallery Lightbox**, and **Café Settings** (updates Footer & Contact Us dynamically).

---

## Running Locally

### 1. Start Backend
```bash
cd backend
npm install
npm run dev
```
*(Backend automatically reads `../1.env` and runs on `http://localhost:5000`)*

### 2. Start Frontend
```bash
cd frontend
npm install
npm run dev
```
*(Frontend runs on `http://localhost:5173` and connects to `http://localhost:5000/api`)*
