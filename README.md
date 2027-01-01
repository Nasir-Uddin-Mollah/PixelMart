# PixelMart - Frontend (Client)

![PixelMart Screenshot](./public/PixelMart.png)

PixelMart is a digital product marketplace where creators sell digital assets and buyers can discover, purchase, and download them securely. This repository contains the **Next.js frontend** for PixelMart, including the public marketplace, Better Auth authentication, role-based dashboards, cart, and Stripe Checkout flow.

## Live Links

- **Frontend (Live):** https://pixelmart-dusky.vercel.app
- **Backend API (Live):** https://pixelmart-server-teal.vercel.app
- **Backend Repository:** https://github.com/Nasir-Uddin-Mollah/PixelMart-Server

## Overview

The frontend is built with **Next.js (App Router)** and **TypeScript**. Authentication is handled with **Better Auth** (email/password and optional Google sign-in), and protected backend requests use Better Auth JWT bearer tokens. Payments are processed with **Stripe Checkout (test mode)**. Order/payment confirmation is verified server-side before orders are fulfilled.

## Key Features

### Public
- Responsive landing page and marketplace UI
- Explore products with search, category filter, and sorting
- Product details page with pricing, seller info, tags, ratings, and reviews
- Public pages: About, Contact, Privacy Policy, Terms, Become a Seller

### Authentication & Roles
- Email/password registration and login
- Optional Google sign-in (when configured)
- Role-based access: **Buyer**, **Seller**, **Admin**
- New users are created as **Buyer** by default
- Protected dashboard routes based on authenticated session/role

### Buyer
- Add products to cart and checkout with Stripe
- Buy-now and cart checkout flow
- Payment success and cancelled-payment pages
- My Orders page (order/payment status)
- My Downloads page (access purchased digital files)
- Submit/update product reviews (purchase-verified, one review per buyer/product)
- Profile settings (update name and upload profile photo from device)

### Seller
- Apply to become a seller from the buyer account
- Seller dashboard workspace
- Create, edit, and manage own products
- View orders/sales for own products
- View earnings summary

### Admin
- Admin dashboard workspace
- Manage users (view users, change role, block/unblock accounts)
- Review seller applications (approve/reject)
- Manage categories (create, activate/deactivate)
- Manage/moderate marketplace products
- View platform orders and revenue overview

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Authentication:** Better Auth (MongoDB adapter + JWT plugin)
- **Database (Auth):** MongoDB
- **Styling/UI:** Tailwind CSS 4, shadcn/ui + Base UI, Lucide icons
- **Payments:** Stripe Checkout (test mode)
- **Image Upload:** ImgBB (profile/product image upload via Next.js API route)
- **Deployment:** Vercel

## Project Structure

```text
src/
  app/
    (auth)/                # Login/Register pages
    (public)/              # Public pages (home, explore, product, cart, payment pages, etc.)
    api/                   # Next.js API routes (auth, checkout session, Stripe webhook, image upload)
    dashboard/             # Role-based dashboard pages
  components/              # UI and feature components
  lib/                     # Auth, API, Stripe, product/order helpers
public/                    # Static assets (including PixelMart screenshot)
```

## Environment Variables

Create a `.env.local` file in the `pixelmart` folder (or copy from `.env.example`).

```env
MONGODB_URI=
DB_NAME=pixelmart

BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000
BETTER_AUTH_TRUSTED_ORIGINS=http://localhost:3000,http://localhost:5000

IMGBB_API_KEY=

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

STRIPE_SECRET_KEY=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
```

> **Important:** Do not commit `.env.local` or real secret values.  
> `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` is optional for the current hosted Stripe Checkout redirect flow.

## Run Locally

### 1. Clone the repository
```bash
git clone https://github.com/Nasir-Uddin-Mollah/PixelMart.git
cd PixelMart
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
- Copy `.env.example` to `.env.local`
- Fill in the required values (MongoDB, Better Auth, backend URL, Stripe, ImgBB, etc.)

### 4. Run the development server
```bash
npm run dev
```

Open http://localhost:3000

## Backend Connection

This frontend expects the PixelMart backend API to be running and accessible via `NEXT_PUBLIC_API_URL`.

- Local backend default: `http://localhost:5000`
- The frontend normalizes the API base to `/api/v1`

## Demo Accounts (for Testing)

- **Buyer:** `buyer.demo@gmail.com` / `Password123`
- **Seller:** `seller.demo@gmail.com` / `Password123`
- **Admin:** `admin.demo@gmail.com` / `Password123`

## Stripe Test Payment

Use Stripe test mode card details:

- **Card Number:** `4242 4242 4242 4242`
- **Expiry Date:** Any future date
- **CVC:** Any 3 digits
- **ZIP/Postal Code:** Any valid value

## Important Notes

- Payment success is verified server-side (Stripe session is re-checked before confirming orders).
- Protected downloads are only available to authorized paid buyers (or permitted roles).
- Admin/role/account status is enforced server-side on the backend.
- After changing `NEXT_PUBLIC_*` variables on Vercel, redeploy the frontend.

## Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production build
npm run lint     # Run ESLint
```

## License

This project was created for educational/assignment purposes.
