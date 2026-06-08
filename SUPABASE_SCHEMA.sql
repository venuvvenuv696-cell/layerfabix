-- SUPABASE DATABASE SETUP
-- Execute this in the Supabase SQL Editor

-- 1. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS public.products (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN (
        '3D Printing Parts', 
        'VMC Machining Parts', 
        '3D Machine', 
        'VMC Machine', 
        'Filament Shop'
    )),
    price NUMERIC NOT NULL,
    description TEXT NOT NULL,
    image_url TEXT NOT NULL,
    variants TEXT[] DEFAULT '{}',
    specifications JSONB DEFAULT '{}',
    stock_count INTEGER DEFAULT 0,
    image_urls TEXT[] DEFAULT '{}',
    status TEXT DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read access" ON public.products FOR SELECT USING (true);
CREATE POLICY "Allow admin all access" ON public.products FOR ALL USING (
    EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE id = auth.uid() AND role = 'admin'
    )
);

-- 2. CUSTOM ORDERS TABLE (Clean slate)
-- Dropping existing table to ensure perfect alignment with the new specification
DROP TABLE IF EXISTS public.custom_orders;

CREATE TABLE public.custom_orders (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    order_id TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    email_reference TEXT NOT NULL,
    secure_line TEXT NOT NULL,
    service_tier TEXT NOT NULL,
    material_grade TEXT NOT NULL,
    unit_quantity INTEGER NOT NULL DEFAULT 1,
    technical_brief TEXT,
    file_urls TEXT[] NOT NULL,
    payment_id TEXT,
    advance_amount DECIMAL DEFAULT 0,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for custom_orders
ALTER TABLE public.custom_orders ENABLE ROW LEVEL SECURITY;

-- Allow anyone to submit a design (Insert)
CREATE POLICY "Allow Public Submissions" ON public.custom_orders 
FOR INSERT WITH CHECK (true);

-- Allow anyone tracking their order to view it
CREATE POLICY "Allow Public Tracking" ON public.custom_orders 
FOR SELECT USING (true);

-- 3. STANDARD ORDERS TABLE
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    customer_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    address TEXT NOT NULL,
    city TEXT NOT NULL,
    country TEXT NOT NULL,
    product_name TEXT NOT NULL,
    product_id UUID REFERENCES public.products(id),
    product_variant TEXT,
    quantity INTEGER NOT NULL DEFAULT 1,
    total_price NUMERIC,
    notes TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'shipped', 'delivered', 'cancelled')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public select for tracking standard orders" ON public.orders FOR SELECT USING (true);
CREATE POLICY "Allow public inserts for orders" ON public.orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow admin to manage all orders" ON public.orders FOR ALL USING (
    EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE id = auth.uid() AND role = 'admin'
    )
);

-- 4. CART ITEMS TABLE
CREATE TABLE IF NOT EXISTS public.cart_items (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    product_name TEXT NOT NULL,
    price NUMERIC NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own cart" ON public.cart_items
    FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 5. PROFILES TABLE & AUTH TRIGGER
DROP TABLE IF EXISTS public.profiles CASCADE;

CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  role TEXT DEFAULT 'customer',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS for Profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = id OR (SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')));

CREATE POLICY "Users can insert own profile" ON public.profiles
    FOR INSERT WITH CHECK (true); -- Trigger is SECURITY DEFINER, but this allows manual sync if needed

CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Function to handle new user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER 
LANGUAGE plpgsql 
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.id IS NULL THEN
    RETURN NEW;
  END IF;

  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    'customer'
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = EXCLUDED.full_name;
    
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  -- Fail-safe: Always return NEW to ensure the user is at least created in auth.users
  RETURN NEW;
END;
$$;

-- Trigger for new user registration
-- Cleaning up ALL potential triggers that might exist on auth.users to avoid conflicts
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP TRIGGER IF EXISTS tr_auth_user_created ON auth.users;
DROP TRIGGER IF EXISTS handle_new_user_trigger ON auth.users;
DROP TRIGGER IF EXISTS sync_user_to_profiles ON auth.users;
DROP TRIGGER IF EXISTS user_profile_trigger ON auth.users;
DROP TRIGGER IF EXISTS create_profile_on_signup ON auth.users;
DROP TRIGGER IF EXISTS on_user_signup ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 5. STORAGE SETUP (Buckets and Policies)
-- NOTE: If this part fails, please create the bucket 'custom-orders' manually 
-- in the Supabase Storage dashboard and check the 'Public' box.

INSERT INTO storage.buckets (id, name, public) 
VALUES ('custom-orders', 'custom-orders', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Bucket Policies
DO $$ 
BEGIN
    -- Allow public uploads
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public Access for Upload') THEN
        CREATE POLICY "Public Access for Upload" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'custom-orders');
    END IF;

    -- Allow public reads
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public Access for Read') THEN
        CREATE POLICY "Public Access for Read" ON storage.objects FOR SELECT USING (bucket_id = 'custom-orders');
    END IF;
END $$;



