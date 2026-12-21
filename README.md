# Sorath Dining — Online Food Ordering & Kitchen Management System

A full-stack restaurant web application for **Sorath Dining** (Airport Circle, Vadodara) built with **React + Vite**, **Express**, **Supabase** (PostgreSQL, Auth, Realtime, RLS), and **Razorpay**.

## Features

- **Customer Website & Ordering**:
  - Preserves the Sorath Dining brand, heritage pages (`Home`, `Menu`, `Our Story`, `Journal`, `Memos`, `Contact`), and interactive UI.
  - Multi-cuisine menu filtering (Kathiyawadi, Punjabi, Indo-Chinese, Beverages & Desserts), search, and dish details.
  - Slide-over **Dining Cart** with quantity controls, special cooking instructions, and automatic 5% GST calculation.
  - **Table QR Ordering**: Scanning a table QR code (`/menu?table=05`) automatically detects and locks the customer's table number.
  - **Dine-In Session Flow**: Place order directly to the kitchen, add more food during the meal, terminate the bill when finished, and pay via **Razorpay** (UPI / Card / NetBanking), **Counter**, or **Cash**.
  - **Live Order Tracking** (`/order/:orderId`) powered by Supabase Realtime.
- **Kitchen Display System (`/kitchen`)**:
  - Role-protected for Kitchen Staff & Admin.
  - Real-time incoming orders with audio/visual alerts, table numbers, item quantities, and cooking instructions.
  - Streamlined 2-column workflow: **Preparing Orders** → **Completed Orders**.
- **Admin Dashboard (`/admin` or `/admin-dashboard`)**:
  - Role-protected for Administrators.
  - Sales & payment reports (Total, Today, Monthly, Paid Orders).
  - Full order history with customer name, phone, table number, and ordered items.
  - Restaurant table management with live **QR Code** generation & PNG download.
  - Menu availability toggles and staff account creation.

## Tech Stack

- **Frontend**: React 18, React Router 6, Vite, Bootstrap 5
- **Backend**: Node.js, Express 5, Razorpay SDK
- **Database & Auth**: Supabase (PostgreSQL, Row Level Security, Realtime, Auth)

## Quick Start

1. **Install dependencies**:
   ```bash
   bun install
   ```
2. **Configure environment variables**:
   Copy `.env.example` to `.env` and fill in your Supabase and Razorpay keys.
3. **Set up Supabase**:
   Run `supabase/migrations/001_init.sql` and `supabase/seed.sql` in your Supabase SQL Editor.
4. **Run backend & frontend**:
   ```bash
   bun run server   # Starts Express API on http://localhost:4000
   bun run dev      # Starts Vite dev server on http://localhost:5173
   ```

For detailed setup, Razorpay test/live mode switching, and deployment instructions, see [`SETUP.md`](SETUP.md).
