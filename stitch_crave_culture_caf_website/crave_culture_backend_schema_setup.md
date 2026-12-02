# Crave Culture Café & Kitchen — Backend Schema & Setup Guide

## 1. Architecture Overview

- **Frontend:** Next.js (App Router, TypeScript) + Tailwind CSS
- **Database & Auth:** Supabase PostgreSQL + Supabase Auth + Supabase Storage
- **Payments:** Razorpay (Test Mode via server-side order creation & HMAC signature verification)
- **Hosting:** Vercel

> **Note:** External service credentials (Supabase URL/keys, Razorpay keys, Vercel project) are environment-configured at deployment time and are never stored in source control.

---

## 2. Supabase PostgreSQL Schema

```sql
-- Enable UUID extension
create extension if not exists "pgcrypto";

-- 1. Users (profiles linked to auth.users)
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

-- 2. Menu Categories
create table public.menu_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text,
  display_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. Menu Items
create table public.menu_items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.menu_categories(id) on delete cascade,
  name text not null,
  slug text unique not null,
  description text,
  price_inr numeric(10,2) not null check (price_inr >= 0),
  is_veg boolean not null default true,
  is_popular boolean not null default false,
  is_available boolean not null default true,
  image_url text,
  customisation_options jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_menu_items_category on public.menu_items(category_id);

-- 4. Customers
create table public.customers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  full_name text not null,
  email text,
  phone text not null,
  default_address text,
  created_at timestamptz not null default now()
);

-- 5. Orders
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text unique not null,
  customer_id uuid references public.customers(id) on delete set null,
  fulfillment_type text not null check (fulfillment_type in ('pickup', 'delivery')),
  delivery_address text,
  subtotal_inr numeric(10,2) not null,
  tax_inr numeric(10,2) not null,
  grand_total_inr numeric(10,2) not null,
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  order_status text not null default 'preparing' check (order_status in ('preparing', 'ready', 'completed', 'cancelled')),
  razorpay_order_id text,
  razorpay_payment_id text,
  created_at timestamptz not null default now()
);
create index idx_orders_created_at on public.orders(created_at desc);

-- 6. Order Items
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  menu_item_id uuid not null references public.menu_items(id) on delete restrict,
  item_name_snapshot text not null,
  unit_price_inr numeric(10,2) not null,
  quantity int not null check (quantity > 0),
  customisation_note text
);
create index idx_order_items_order on public.order_items(order_id);

-- 7. Contact Messages
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null,
  subject text not null,
  message text not null,
  status text not null default 'new' check (status in ('new', 'reviewed', 'resolved')),
  created_at timestamptz not null default now()
);

-- 8. Blog Posts
create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  meta_title text,
  meta_description text,
  excerpt text,
  content_markdown text not null,
  featured_image_url text,
  author_name text not null default 'Crave Culture Editorial Team',
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

-- 9. Newsletter Subscribers
create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  created_at timestamptz not null default now()
);

-- 10. Testimonials
create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  guest_name text not null,
  quote text not null,
  rating int not null default 5 check (rating between 1 and 5),
  is_featured boolean not null default true,
  created_at timestamptz not null default now()
);
```

---

## 3. Row Level Security (RLS) Policies

Enable RLS on every table and restrict mutations to authenticated admins or validated server-side API routes:

```sql
alter table public.menu_categories enable row level security;
alter table public.menu_items enable row level security;
alter table public.blog_posts enable row level security;
alter table public.testimonials enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.contact_messages enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- Public read access for storefront catalog & published content
create policy "Public read active categories" on public.menu_categories for select using (is_active = true);
create policy "Public read available menu items" on public.menu_items for select using (is_available = true);
create policy "Public read published blogs" on public.blog_posts for select using (is_published = true);
create policy "Public read featured testimonials" on public.testimonials for select using (is_featured = true);

-- Admin full access helper
create policy "Admin all menu_items" on public.menu_items for all
  using (exists (select 1 from public.users u where u.id = auth.uid() and u.role = 'admin'));
create policy "Admin all orders" on public.orders for all
  using (exists (select 1 from public.users u where u.id = auth.uid() and u.role = 'admin'));
```

---

## 4. Server-Side Checkout & Price Verification

1. Client submits `[{ menu_item_id, quantity, customisation_note }]` + fulfillment & customer details to `POST /api/orders/create`.
2. Server queries `public.menu_items` for authoritative `price_inr` values—never trusting client-submitted prices.
3. Server computes `subtotal_inr`, `tax_inr` (5% GST), and `grand_total_inr`, creates a Razorpay Order in test mode (`amount = grand_total_inr * 100`), and stores the pending order in `public.orders`.
4. After Razorpay checkout completes, `POST /api/orders/verify` verifies the HMAC SHA-256 signature using `RAZORPAY_KEY_SECRET` before marking `payment_status = 'paid'`.

---

## 5. Required Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
NEXT_PUBLIC_SITE_URL=
```

---

## 6. Deployment & Admin Access Checklist

1. Run the SQL schema in the Supabase SQL Editor and create a storage bucket `menu-images` (public read).
2. Create an admin user in Supabase Auth and set `role = 'admin'` in `public.users`.
3. Add all environment variables in Vercel Project Settings (keep `SUPABASE_SERVICE_ROLE_KEY` and `RAZORPAY_KEY_SECRET` server-only).
4. Deploy to Vercel and verify `/sitemap.xml`, `/robots.txt`, order creation in Razorpay test mode, and contact form validation.
