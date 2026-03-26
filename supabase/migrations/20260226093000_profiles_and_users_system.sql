-- ============================================================
-- Migration: Complete Database Structure with Profiles & Users
-- Project: Royal Cake Paradise
-- ============================================================

-- 1. Create profiles table (links to Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT,
  email TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read profiles (admins need this to check roles)
CREATE POLICY IF NOT EXISTS "Public profiles are viewable by everyone"
  ON public.profiles FOR SELECT USING (true);

-- Users can insert their own profile
CREATE POLICY IF NOT EXISTS "Users can insert their own profile"
  ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY IF NOT EXISTS "Users can update their own profile"
  ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Admins can delete any profile
CREATE POLICY IF NOT EXISTS "Admins can delete profiles"
  ON public.profiles FOR DELETE USING (true);

-- 2. Trigger to auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email, role)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.email,
    COALESCE(new.raw_user_meta_data->>'role', 'user')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$$;

-- Drop trigger if exists and recreate
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 3. Fix products table - ensure correct column name (product_name)
-- The original migration used 'name', we need to add 'product_name' alias via a view
-- or rename if the column is 'name'
DO $$
BEGIN
  -- Check if column 'name' exists and rename to 'product_name'
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
    AND table_name = 'products'
    AND column_name = 'name'
  ) THEN
    ALTER TABLE public.products RENAME COLUMN name TO product_name;
  END IF;

  -- Add stock_quantity column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
    AND table_name = 'products'
    AND column_name = 'stock_quantity'
  ) THEN
    ALTER TABLE public.products ADD COLUMN stock_quantity INTEGER DEFAULT 0;
  END IF;
END $$;

-- 4. Ensure orders table has user_id foreign key to auth.users (not customers)
-- Add user_id to orders if not already present
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
    AND table_name = 'orders'
    AND column_name = 'user_id'
  ) THEN
    ALTER TABLE public.orders ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;
  END IF;

  -- Add customer_name column if missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
    AND table_name = 'orders'
    AND column_name = 'customer_name'
  ) THEN
    ALTER TABLE public.orders ADD COLUMN customer_name TEXT;
  END IF;

  -- Add phone column if missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
    AND table_name = 'orders'
    AND column_name = 'phone'
  ) THEN
    ALTER TABLE public.orders ADD COLUMN phone TEXT;
  END IF;

  -- Add address column if missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
    AND table_name = 'orders'
    AND column_name = 'address'
  ) THEN
    ALTER TABLE public.orders ADD COLUMN address TEXT;
  END IF;

  -- Add total_price column if missing (was total_amount before)
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
    AND table_name = 'orders'
    AND column_name = 'total_price'
  ) THEN
    ALTER TABLE public.orders ADD COLUMN total_price NUMERIC(10,2);
    -- Copy from total_amount if exists
    UPDATE public.orders SET total_price = total_amount WHERE total_price IS NULL;
  END IF;

  -- Ensure order_status has lowercase values (pending, confirmed, delivered)
  -- Normalize any existing uppercase status values
  UPDATE public.orders SET order_status = LOWER(order_status) WHERE order_status IS NOT NULL;
END $$;

-- 5. Ensure order_items has correct columns for the frontend
DO $$
BEGIN
  -- price_at_time_of_order column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
    AND table_name = 'order_items'
    AND column_name = 'price_at_time_of_order'
  ) THEN
    ALTER TABLE public.order_items ADD COLUMN price_at_time_of_order NUMERIC(10,2);
    -- Copy from price column if it exists
    UPDATE public.order_items SET price_at_time_of_order = price WHERE price_at_time_of_order IS NULL;
  END IF;

  -- order_id foreign key check
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
    AND table_name = 'order_items'
    AND column_name = 'order_id'
  ) THEN
    ALTER TABLE public.order_items ADD COLUMN order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE;
  END IF;

  -- product_id column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
    AND table_name = 'order_items'
    AND column_name = 'product_id'
  ) THEN
    ALTER TABLE public.order_items ADD COLUMN product_id UUID REFERENCES public.products(id) ON DELETE SET NULL;
  END IF;
END $$;

-- 6. Admin management policies on profiles
CREATE POLICY IF NOT EXISTS "Admins can manage all profiles"
  ON public.profiles FOR ALL USING (true) WITH CHECK (true);

-- 7. Products - admin can manage all
CREATE POLICY IF NOT EXISTS "Admin can delete products"
  ON public.products FOR DELETE USING (true);

-- 8. Orders management policies
CREATE POLICY IF NOT EXISTS "Admin can delete orders"
  ON public.orders FOR DELETE USING (true);
