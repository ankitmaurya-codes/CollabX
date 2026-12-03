# CollabX — AI-Powered Smart Campus Ecosystem

**Tagline:** *One Campus. Connected.*  
**AI Assistant:** *CampusBot by CollabX*

CollabX is a production-ready MERN full-stack SaaS web application built to unify campus resource discovery, department inventory management, equipment borrowing, community demand voting, QR asset tagging, and AI-powered analytics across **8 campus departments** and **80+ preloaded products**.

---

## Key Features

- **Modern Dark Pro & Light Themes:** Persisted dark/light toggle across every page and component (`#080F1E` / `#0C1528` / `#111E33` in Dark Pro; `#F5F8FC` / `#FFFFFF` in Light Mode).
- **Role-Based Access Control (Backend + Frontend):**
  - **Student:** Browse 8 departments & 80+ items, search/filter, borrow eligible reusable resources, submit missing item requests, vote (1 vote per user per request), access CampusBot, receive notifications.
  - **Section Manager:** Scoped strictly to their assigned department — add/edit/delete products, adjust stock, review requests, approve/issue/return borrowed equipment, view department analytics.
  - **Super Admin:** Manage all users & roles, assign managers to departments, manage all departments/inventory/requests/borrows, broadcast campus-wide announcements, view global AI reports.
- **8 Connected Campus Departments (80 Seeded Products):**
  - **Gym**, **Library**, **Sports**, **Computer Lab**, **Electronic Lab**, **Hostel**, **Canteen**, **Stationery Store** — each with its own unique cover illustration, Lucide icon, accent color, and 10 product-specific SVG illustrations.
- **CampusBot by CollabX & AI Reports:** Powered by Google Gemini API on the server with automatic live-database fallback when no API key is configured.
- **QR Code Asset Tags:** Per-product QR codes linking to the live product detail page with PNG download and print-ready labels.

---

## Technology Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router DOM, Axios, Lucide React, Recharts, React Hot Toast, `qrcode.react`
- **Backend:** Node.js, Express.js, MongoDB Atlas, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `helmet`, `express-rate-limit`, `cors`, `dotenv`, `@google/generative-ai`

---

## Folder Structure

```text
collabx-v2/
├── backend/
│   ├── config/          # MongoDB connection
│   ├── controllers/     # Auth, Departments, Items, Requests, Borrowing, Users, Notifications, Dashboard, AI
│   ├── middleware/      # JWT protect, RBAC authorize, centralized error handler
│   ├── models/          # 9 Mongoose schemas (User, Department, Category, Item, ItemRequest, Vote, BorrowRecord, Notification, ActivityLog)
│   ├── routes/          # Modular Express API routes
│   ├── seed/            # Idempotent catalog data, seedDatabase.js, verifySeed.js
│   ├── services/        # Gemini AI + database fallback service
│   ├── utils/           # Activity & notification helpers
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/          # Favicon + served SVG assets
│   ├── scripts/         # Asset generator script
│   ├── src/
│   │   ├── assets/      # Branding, departments, products, icons, illustrations
│   │   ├── components/  # Reusable UI components (ProductCard, DepartmentCard, QR, modals)
│   │   ├── context/     # AuthContext, ThemeContext
│   │   ├── layouts/     # Collapsible sidebar + top navbar SaaS layout
│   │   ├── pages/       # Dashboards, Departments, Inventory, ProductDetail, Voting, Borrowing, CampusBot, AI Reports, Admin Users
│   │   ├── services/    # Centralized Axios API client
│   │   └── styles/      # Tailwind + theme CSS custom properties
│   ├── .env.example
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
├── render.yaml
├── .gitignore
└── README.md
```

---

## Windows PowerShell Local Setup

> **Note:** On Windows systems where PowerShell blocks `npm.ps1`, use `npm.cmd`.

### 1. Clone / Open Project
```powershell
cd C:\Users\SK\OneDrive\Desktop\collabx-v2
```

### 2. Configure MongoDB Atlas
1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and password under **Database Access**.
3. Under **Network Access**, allow your current IP (or `0.0.0.0/0` for Render cloud deployment).
4. Copy the connection string (`mongodb+srv://<username>:<password>@<cluster>.mongodb.net/collabx?retryWrites=true&w=majority`).

### 3. Backend Setup & Database Seeding
```powershell
cd backend
npm.cmd install
Copy-Item .env.example .env
```
Edit `backend\.env` with your `MONGODB_URI`, a strong `JWT_SECRET`, and optionally `GEMINI_API_KEY`.

Run the repeatable seed script and verify all 8 departments & 80 products:
```powershell
npm.cmd run seed
npm.cmd run verify-seed
```

Start the backend server:
```powershell
npm.cmd run dev
```
*(Uses `node --watch server.js`; for production run `npm.cmd start`.)*

### 4. Frontend Setup
Open a second PowerShell terminal:
```powershell
cd C:\Users\SK\OneDrive\Desktop\collabx-v2\frontend
npm.cmd install
Copy-Item .env.example .env
npm.cmd run dev
```
Open `http://localhost:5173`.

### Documented Demo Accounts (Created by `npm.cmd run seed`)
- **Super Admin:** `admin@collabx.edu` / `Admin@123`
- **Section Manager (Computer Lab):** `manager.lab@collabx.edu` / `Manager@123`
- **Section Manager (Sports):** `manager.sports@collabx.edu` / `Manager@123`
- **Student:** `student@collabx.edu` / `Student@123`

---

## Public Internet Deployment (Render + Vercel + MongoDB Atlas)

### Step 1: Push to GitHub
```powershell
git init
git add .
git commit -m "Initial CollabX smart campus ecosystem"
git branch -M main
git remote add origin https://github.com/<your-username>/collabx.git
git push -u origin main
```

### Step 2: Deploy Backend on Render
1. Go to [Render Dashboard](https://dashboard.render.com/) -> **New +** -> **Web Service** (or **Blueprint** using `render.yaml`).
2. Connect your GitHub repository.
3. Set **Root Directory** to `backend`, **Build Command** to `npm install`, **Start Command** to `npm start`.
4. Add Environment Variables:
   - `NODE_ENV=production`
   - `MONGODB_URI=<your MongoDB Atlas URI>`
   - `JWT_SECRET=<strong 32+ char random string>`
   - `JWT_EXPIRES_IN=7d`
   - `FRONTEND_URL=https://<your-vercel-app>.vercel.app`
   - `ALLOWED_ORIGINS=https://<your-vercel-app>.vercel.app`
   - `GEMINI_API_KEY=<your Gemini API key>` *(optional)*
   - `GEMINI_MODEL=gemini-2.0-flash`
5. Deploy and verify `https://<your-render-service>.onrender.com/api/health` returns `{"success":true,"service":"CollabX API",...}`.
6. Run `npm run seed` once against Atlas (locally from `backend/` with Atlas `MONGODB_URI`, or via Render Shell).

### Step 3: Deploy Frontend on Vercel
1. Go to [Vercel Dashboard](https://vercel.com/new) -> Import your GitHub repository.
2. Set **Root Directory** to `frontend`.
3. Framework Preset: **Vite** (`npm run build`, output directory `dist`).
4. Add Environment Variable:
   - `VITE_API_URL=https://<your-render-service>.onrender.com/api`
5. Deploy! `frontend/vercel.json` handles SPA client-side routing on browser refresh and direct URL navigation.
6. Copy your live Vercel URL (`https://your-app.vercel.app`) back into Render's `FRONTEND_URL` and `ALLOWED_ORIGINS` env vars and trigger a Render redeploy if you added it after.

---

## Troubleshooting

- **PowerShell `npm.ps1 cannot be loaded`:** Always use `npm.cmd` in Windows PowerShell, or run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.
- **CORS blocked on deployed site:** Ensure Render's `ALLOWED_ORIGINS` contains your exact `https://...vercel.app` origin without a trailing slash.
- **404 on page refresh in Vercel:** Confirm `frontend/vercel.json` is committed in the `frontend` root directory.
- **MongoDB Atlas connection timeout:** Whitelist `0.0.0.0/0` in MongoDB Atlas -> Network Access for Render outbound IPs.
