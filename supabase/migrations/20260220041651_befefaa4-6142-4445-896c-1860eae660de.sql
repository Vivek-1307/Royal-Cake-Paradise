
-- 1. Rename Wedding Cakes to Customize Cakes
UPDATE products SET category = 'Customize Cakes' WHERE category = 'Wedding Cakes';

-- 2. Add new Customize Cakes products
INSERT INTO products (name, category, price, description, egg_type, available) VALUES
('Birthday Cake', 'Customize Cakes', 899, 'Colorful birthday celebration cake with custom message and decorations', 'With Egg', true),
('Anniversary Cake', 'Customize Cakes', 999, 'Elegant anniversary cake with romantic decorations and personalized message', 'With Egg', true),
('Brownie Slab Cake', 'Customize Cakes', 749, 'Rich chocolate brownie slab cake with ganache topping', 'With Egg', true),
('Surprise Cake', 'Customize Cakes', 1099, 'Special surprise cake with hidden filling and custom decorations', 'With Egg', true);

-- 3. Create coupons table
CREATE TABLE public.coupons (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  discount_type TEXT NOT NULL DEFAULT 'percentage',
  discount_value NUMERIC NOT NULL DEFAULT 0,
  min_order_amount NUMERIC DEFAULT 0,
  max_uses INTEGER DEFAULT NULL,
  used_count INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active coupons" ON public.coupons
  FOR SELECT USING (is_active = true);

CREATE POLICY "Admin can manage coupons" ON public.coupons
  FOR ALL USING (true) WITH CHECK (true);

-- 4. Add coupon columns to orders
ALTER TABLE public.orders ADD COLUMN coupon_code TEXT DEFAULT NULL;
ALTER TABLE public.orders ADD COLUMN discount_amount NUMERIC DEFAULT 0;

-- 5. Create product-images storage bucket
INSERT INTO storage.buckets (id, name, public) VALUES ('product-images', 'product-images', true);

CREATE POLICY "Anyone can view product images" ON storage.objects
  FOR SELECT USING (bucket_id = 'product-images');

CREATE POLICY "Anyone can upload product images" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'product-images');

CREATE POLICY "Anyone can update product images" ON storage.objects
  FOR UPDATE USING (bucket_id = 'product-images');

CREATE POLICY "Anyone can delete product images" ON storage.objects
  FOR DELETE USING (bucket_id = 'product-images');

-- 6. Seed sample coupons
INSERT INTO coupons (code, discount_type, discount_value, min_order_amount) VALUES
('WELCOME10', 'percentage', 10, 500),
('FLAT50', 'fixed', 50, 300);
