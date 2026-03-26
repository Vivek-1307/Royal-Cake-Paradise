

# Royal Cake Paradise - Feature Enhancement Plan

## Overview
This plan covers all the requested features: product detail page, About page with social links, "Customize Cakes" category (replacing "Wedding Cakes"), discount coupon system, order notifications to owner, product image uploads in admin, and a WhatsApp chat button with owner details.

---

## 1. Product Detail Page (`/product/:id`)

**What it does:** When a customer clicks any cake, they see a full-page view with:
- Large product image
- Name, description, price, egg type
- Customer reviews and ratings for that product
- Add to Cart, Favourite, and WhatsApp order buttons

**Technical details:**
- Create `src/pages/ProductDetail.tsx` with route `/product/:id`
- Fetch product by ID from the `products` table
- Fetch approved reviews filtered by `product_id`
- Include review submission form (linked to this product)
- Link from `ProductCard` -- clicking the card image/name navigates to `/product/:id`
- Add route in `App.tsx`

---

## 2. About Page (`/about`)

**What it does:** A dedicated About page with:
- Owner name: **Hanitha Shree**
- Shop story, location (Kumbakonam)
- WhatsApp chat link: **7305370248**
- Instagram: `https://www.instagram.com/royal_cake_paradise?igsh=c2Zpc3N0M2xmb2pz`
- YouTube: `https://m.youtube.com/@royalcakeparadise...`
- Contact info and working hours

**Technical details:**
- Create `src/pages/About.tsx`
- Add route `/about` in `App.tsx`
- Add "About" link to Navbar and Footer
- Add social media links (Instagram, YouTube, WhatsApp) to Footer as well

---

## 3. Rename "Wedding Cakes" to "Customize Cakes"

**What it does:** Replace the "Wedding Cakes" category with "Customize Cakes" containing sub-types:
- Birthday Cake
- Wedding Cake
- Brownie Slab Cake
- Anniversary Cake
- Surprise Cakes

**Technical details:**
- Database migration: `UPDATE products SET category = 'Customize Cakes' WHERE category = 'Wedding Cakes'`
- Add new products for birthday, anniversary, and surprise cakes
- Update `src/lib/products.ts` -- rename the category in the `categories` array and `categoryImages` map
- Update `src/pages/Index.tsx` category image map
- Generate a new category image for "Customize Cakes"

---

## 4. Discount Coupon Code System

**What it does:** Customers can enter a promo code at checkout for a discount (percentage or fixed amount).

**Technical details:**
- Database migration: Create `coupons` table with columns: `id`, `code` (unique), `discount_type` (percentage/fixed), `discount_value`, `min_order_amount`, `max_uses`, `used_count`, `is_active`, `expires_at`, `created_at`
- Add RLS: anyone can read active coupons (for validation), admin can manage
- Update `Checkout.tsx` to include a coupon input field, validate against the database, and apply discount to the total
- Store `coupon_code` and `discount_amount` on the `orders` table (migration to add columns)
- Admin can create/manage coupons (new `AdminCoupons.tsx` page or section)

---

## 5. Order Notification to Owner via WhatsApp

**What it does:** When a new order is placed, the owner (7305370248) gets notified. Since we cannot send WhatsApp messages server-side without a paid API, we will:
- After order placement, open a pre-filled WhatsApp message to the owner with order details (already partially done on the confirmation page)
- Additionally, auto-redirect to WhatsApp with order summary

This is already partially implemented on the `OrderConfirmation` page. We will enhance it to automatically prompt the customer to send the WhatsApp message.

---

## 6. Product Image Upload in Admin

**What it does:** Admin can upload images for individual products instead of using category-based defaults.

**Technical details:**
- Create a storage bucket `product-images` (public) via migration
- Add RLS policy allowing uploads
- Update `AdminProducts.tsx` form to include a file input for image upload
- Upload image to storage, save the public URL in `products.image_url`
- Update `ProductCard.tsx` to prefer `product.image_url` over `categoryImages` fallback

---

## 7. WhatsApp Chat Button and Social Links

**What it does:** 
- Floating WhatsApp button (already exists) -- keep it
- Add social media links (Instagram, YouTube) to Footer
- Add WhatsApp, Instagram, YouTube to the About page

**Technical details:**
- Update `Footer.tsx` to add Instagram and YouTube icons/links
- The floating WhatsApp button already works -- no changes needed

---

## 8. Navigation Updates

- Add "About" link to Navbar (desktop and mobile menu)
- Add "About" link to Footer quick links

---

## New Files to Create
1. `src/pages/ProductDetail.tsx` -- Product detail page
2. `src/pages/About.tsx` -- About page with social links
3. `src/pages/admin/AdminCoupons.tsx` -- Coupon management

## Files to Modify
1. `src/App.tsx` -- Add new routes
2. `src/lib/products.ts` -- Rename category
3. `src/pages/Index.tsx` -- Update category map
4. `src/components/ProductCard.tsx` -- Link to detail page, use product image_url
5. `src/components/Navbar.tsx` -- Add About link
6. `src/components/Footer.tsx` -- Add About link, social media icons
7. `src/pages/Checkout.tsx` -- Add coupon code field
8. `src/pages/admin/AdminProducts.tsx` -- Add image upload
9. `src/pages/admin/AdminLayout.tsx` -- Add Coupons nav item

## Database Migrations
1. Rename "Wedding Cakes" category to "Customize Cakes" and add new products
2. Create `coupons` table
3. Add `coupon_code` and `discount_amount` columns to `orders` table
4. Create `product-images` storage bucket with policies

