-- ============================================================
-- Migration: Admin User Setup + RLS Policy Fixes
-- Project: Royal Cake Paradise
-- Run this in: Supabase Dashboard → SQL Editor
-- ============================================================

-- 1. Fix products table RLS policies for admin CRUD
DROP POLICY IF EXISTS "Admin can manage products" ON public.products;
DROP POLICY IF EXISTS "Admin can delete products" ON public.products;

CREATE POLICY "Anyone can view products" ON public.products
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert products" ON public.products
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update products" ON public.products
  FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete products" ON public.products
  FOR DELETE USING (auth.role() = 'authenticated');

-- 2. Fix orders table RLS for admin management
DROP POLICY IF EXISTS "Admin can delete orders" ON public.orders;

CREATE POLICY "Authenticated users can delete orders" ON public.orders
  FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update orders" ON public.orders
  FOR UPDATE USING (auth.role() = 'authenticated');

-- 3. Fix order_items RLS for cascading deletes (admin)
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can insert order items" ON public.order_items;
DROP POLICY IF EXISTS "Anyone can view order items" ON public.order_items;

CREATE POLICY "Anyone can insert order items" ON public.order_items
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can view order items" ON public.order_items
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can delete order items" ON public.order_items
  FOR DELETE USING (auth.role() = 'authenticated');

-- 4. Fix coupons RLS - admins need full access
DROP POLICY IF EXISTS "Anyone can view active coupons" ON public.coupons;
DROP POLICY IF EXISTS "Admin can manage coupons" ON public.coupons;

CREATE POLICY "Anyone can view active coupons" ON public.coupons
  FOR SELECT USING (is_active = true OR auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can manage coupons" ON public.coupons
  FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

-- 5. Fix reviews RLS
DROP POLICY IF EXISTS "Anyone can update reviews" ON public.reviews;
DROP POLICY IF EXISTS "Anyone can delete reviews" ON public.reviews;

CREATE POLICY "Authenticated users can update reviews" ON public.reviews
  FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete reviews" ON public.reviews
  FOR DELETE USING (auth.role() = 'authenticated');

-- 6. Fix profiles - admin can read all profiles
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
DROP POLICY IF EXISTS "Admins can manage all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can delete profiles" ON public.profiles;

CREATE POLICY "Authenticated users can view all profiles" ON public.profiles
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can delete profiles" ON public.profiles
  FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- 7. Ensure stock_quantity column exists on products
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS stock_quantity INTEGER DEFAULT 0;

-- ============================================================
-- IMPORTANT: After running this script, go to:
-- Supabase Dashboard → Authentication → Users → Invite User
-- Create your admin account with your email + password.
-- Then run the UPDATE below with your user's UUID:
-- ============================================================

-- After creating the user in Auth, update their profile to admin:
-- (Replace 'YOUR-USER-UUID-HERE' with the actual UUID from Auth → Users)

-- UPDATE public.profiles
-- SET role = 'admin'
-- WHERE id = 'YOUR-USER-UUID-HERE';

-- OR if profile row doesn't exist yet, insert it:
-- INSERT INTO public.profiles (id, email, name, role)
-- VALUES ('YOUR-USER-UUID-HERE', 'your@email.com', 'Admin', 'admin')
-- ON CONFLICT (id) DO UPDATE SET role = 'admin';
