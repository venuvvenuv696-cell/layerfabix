-- 1. Create the custom_orders table (Clean slate)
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

-- 2. Enable RLS
ALTER TABLE public.custom_orders ENABLE ROW LEVEL SECURITY;

-- 3. Create policies
CREATE POLICY "Allow public inserts" ON public.custom_orders
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public tracking" ON public.custom_orders
    FOR SELECT USING (true);

-- 4. STORAGE SETUP
-- Create the bucket for custom-orders
INSERT INTO storage.buckets (id, name, public) 
VALUES ('custom-orders', 'custom-orders', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Policy to allow public uploads to custom-orders bucket
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow public uploads') THEN
        CREATE POLICY "Allow public uploads" ON storage.objects
            FOR INSERT WITH CHECK (bucket_id = 'custom-orders');
    END IF;
END $$;

-- Policy to allow public to view files
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow public view') THEN
        CREATE POLICY "Allow public view" ON storage.objects
            FOR SELECT USING (bucket_id = 'custom-orders');
    END IF;
END $$;
