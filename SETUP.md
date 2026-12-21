# Sorath Dining — Setup & Deployment Guide

## 1. Running Locally
1. Copy `.env.example` to `.env` and fill in your Supabase and Razorpay credentials.
2. Install dependencies:
   ```bash
   bun install
   ```
3. Start the backend API server (port `4000`):
   ```bash
   bun run server
   ```
4. In a second terminal, start the React + Vite frontend (port `5173`):
   ```bash
   bun run dev
   ```

## 2. Creating and Configuring Supabase
1. Create a new project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run `supabase/migrations/001_init.sql` to create all tables, indexes, RLS policies, and Realtime publications.
3. Run `supabase/seed.sql` to seed `Table 01`–`Table 06` and menu categories.
4. Copy your **Project URL**, **anon public key**, and **service_role key** into `.env`.

## 3. Configuring Razorpay Test Credentials
1. Log in to [dashboard.razorpay.com](https://dashboard.razorpay.com) and switch to **Test Mode**.
2. Go to **Account & Settings → API Keys** and generate a Test Key (`rzp_test_...` and Key Secret).
3. Put `VITE_RAZORPAY_KEY_ID` and `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` in `.env`.

## 4. Setting Up the First Admin Account
1. In Supabase Dashboard → **Authentication → Users**, click **Add User** and create your admin email & password.
2. Copy the new user's UUID and run in SQL Editor:
   ```sql
   insert into public.staff_profiles (id, email, full_name, role, is_active)
   values ('<USER_UUID>', 'admin@sorathdining.com', 'Sorath Admin', 'admin', true);
   ```
3. Log in at `/admin-dashboard` (or `/admin-dashboard.html`).

## 5. Creating Restaurant Tables & QR Codes
1. Sign in to `/admin-dashboard`.
2. Open the **Tables & QR Codes** tab.
3. Add tables (e.g., `07`) and click **QR** to download the PNG QR code.
4. Scanning a QR code opens `/menu?table=05` and automatically locks the customer's cart to `Table 05`.

## 6. Deploying
- **Frontend**: Deploy the `dist/` folder (`bun run build`) to Vercel, Netlify, or Cloudflare Pages with `VITE_*` environment variables set.
- **Backend**: Deploy `server/index.js` to Render, Railway, or Fly.io with `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `FRONTEND_URL` set.

## 7. Switching Razorpay from Test Mode to Live Mode
1. Complete Razorpay KYC in your Razorpay Dashboard and switch to **Live Mode**.
2. Generate Live API Keys (`rzp_live_...` and Live Secret).
3. Update `VITE_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_ID`, and `RAZORPAY_KEY_SECRET` in your production environment variables and redeploy.
