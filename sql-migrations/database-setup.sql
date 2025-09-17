-- FlowBook Database Setup
-- This file contains all the necessary SQL to set up your FlowBook application database

-- =====================================================
-- 1. CREATE TABLES
-- =====================================================

-- Create reusable updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Businesses table
CREATE TABLE IF NOT EXISTS public.businesses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID, -- Supabase auth user id (no FK by design)
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  email TEXT,
  phone TEXT,
  services JSONB NOT NULL DEFAULT '[]', -- [{ name, price, duration }]
  available_hours JSONB NOT NULL DEFAULT '{}'::jsonb, -- { mon: {open:"09:00", close:"17:00"}, ... }
  settings JSONB DEFAULT '{}'::jsonb, -- Business settings including business_hours, booking_settings, etc.
  timezone TEXT NOT NULL DEFAULT 'UTC',
  logo_url TEXT,
  description TEXT,
  website TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  postal_code TEXT,
  country TEXT DEFAULT 'United States',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Bookings table
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT,
  notes TEXT,
  service TEXT NOT NULL,
  date DATE NOT NULL,
  appointment_time TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  amount DECIMAL(10,2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(business_id, customer_email, date, appointment_time) -- Add unique constraint for business + customer + date + time
);

-- Customers table (for better customer management)
CREATE TABLE IF NOT EXISTS public.customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(business_id, email)
);

-- Services table (for better service management)
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL DEFAULT 0,
  duration_minutes INTEGER NOT NULL DEFAULT 60,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(business_id, name) -- Add unique constraint for business + service name
);

-- =====================================================
-- 2. CREATE INDEXES
-- =====================================================

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_businesses_slug ON public.businesses(slug);
CREATE INDEX IF NOT EXISTS idx_businesses_owner_id ON public.businesses(owner_id);
CREATE INDEX IF NOT EXISTS idx_bookings_business_date ON public.bookings(business_id, date);
CREATE INDEX IF NOT EXISTS idx_bookings_customer_email ON public.bookings(customer_email);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings(status);
CREATE INDEX IF NOT EXISTS idx_customers_business_email ON public.customers(business_id, email);
CREATE INDEX IF NOT EXISTS idx_services_business_id ON public.services(business_id);
CREATE INDEX IF NOT EXISTS idx_bookings_business_customer_date ON public.bookings(business_id, customer_email, date, appointment_time);

-- =====================================================
-- 3. CREATE TRIGGERS
-- =====================================================

-- Triggers for updated_at columns
DROP TRIGGER IF EXISTS update_businesses_updated_at ON public.businesses;
CREATE TRIGGER update_businesses_updated_at
BEFORE UPDATE ON public.businesses
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_bookings_updated_at ON public.bookings;
CREATE TRIGGER update_bookings_updated_at
BEFORE UPDATE ON public.bookings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_customers_updated_at ON public.customers;
CREATE TRIGGER update_customers_updated_at
BEFORE UPDATE ON public.customers
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_services_updated_at ON public.services;
CREATE TRIGGER update_services_updated_at
BEFORE UPDATE ON public.services
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- =====================================================
-- 4. ROW LEVEL SECURITY (RLS)
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

-- Policies for businesses
DROP POLICY IF EXISTS "public_can_view_businesses" ON public.businesses;
CREATE POLICY "public_can_view_businesses"
ON public.businesses
FOR SELECT
USING (true);

DROP POLICY IF EXISTS "owners_can_insert_their_business" ON public.businesses;
CREATE POLICY "owners_can_insert_their_business"
ON public.businesses
FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL AND owner_id = auth.uid());

-- Development-friendly policy for unauthenticated inserts
DROP POLICY IF EXISTS "dev_can_insert_business" ON public.businesses;
CREATE POLICY "dev_can_insert_business"
ON public.businesses
FOR INSERT
WITH CHECK (auth.uid() IS NULL);

-- Alternative: Allow all operations for development (comment out in production)
-- DROP POLICY IF EXISTS "dev_allow_all_businesses" ON public.businesses;
-- CREATE POLICY "dev_allow_all_businesses"
-- ON public.businesses
-- FOR ALL
-- USING (true);

DROP POLICY IF EXISTS "owners_can_update_business" ON public.businesses;
CREATE POLICY "owners_can_update_business"
ON public.businesses
FOR UPDATE
USING (auth.uid() = owner_id);

DROP POLICY IF EXISTS "owners_can_delete_business" ON public.businesses;
CREATE POLICY "owners_can_delete_business"
ON public.businesses
FOR DELETE
USING (auth.uid() = owner_id);

-- Policies for bookings
DROP POLICY IF EXISTS "anyone_can_create_booking" ON public.bookings;
CREATE POLICY "anyone_can_create_booking"
ON public.bookings
FOR INSERT
WITH CHECK (true);

DROP POLICY IF EXISTS "owners_can_view_bookings" ON public.bookings;
CREATE POLICY "owners_can_view_bookings"
ON public.bookings
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.businesses b
    WHERE b.id = bookings.business_id
      AND b.owner_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "owners_can_update_bookings" ON public.bookings;
CREATE POLICY "owners_can_update_bookings"
ON public.bookings
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.businesses b
    WHERE b.id = bookings.business_id
      AND b.owner_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "owners_can_delete_bookings" ON public.bookings;
CREATE POLICY "owners_can_delete_bookings"
ON public.bookings
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.businesses b
    WHERE b.id = bookings.business_id
      AND b.owner_id = auth.uid()
  )
);

-- Policies for customers
DROP POLICY IF EXISTS "owners_can_manage_customers" ON public.customers;
CREATE POLICY "owners_can_manage_customers"
ON public.customers
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.businesses b
    WHERE b.id = customers.business_id
      AND b.owner_id = auth.uid()
  )
);

-- Development-friendly policy for customers
DROP POLICY IF EXISTS "dev_can_manage_customers" ON public.customers;
CREATE POLICY "dev_can_manage_customers"
ON public.customers
FOR ALL
USING (auth.uid() IS NULL);

-- Policies for services
DROP POLICY IF EXISTS "owners_can_manage_services" ON public.services;
CREATE POLICY "owners_can_manage_services"
ON public.services
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.businesses b
    WHERE b.id = services.business_id
      AND b.owner_id = auth.uid()
  )
);

-- Development-friendly policy for services
DROP POLICY IF EXISTS "dev_can_manage_services" ON public.services;
CREATE POLICY "dev_can_manage_services"
ON public.services
FOR ALL
USING (auth.uid() IS NULL);

-- =====================================================
-- 4.5. ENSURE ALL COLUMNS EXIST (MIGRATION SAFETY)
-- =====================================================

-- Ensure all columns exist (in case table was created before)
DO $$
BEGIN
  -- Add description column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'businesses' AND column_name = 'description'
  ) THEN
    ALTER TABLE public.businesses ADD COLUMN description TEXT;
  END IF;
  
  -- Add logo_url column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'businesses' AND column_name = 'logo_url'
  ) THEN
    ALTER TABLE public.businesses ADD COLUMN logo_url TEXT;
  END IF;
  
  -- Add website column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'businesses' AND column_name = 'website'
  ) THEN
    ALTER TABLE public.businesses ADD COLUMN website TEXT;
  END IF;
  
  -- Add address column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'businesses' AND column_name = 'address'
  ) THEN
    ALTER TABLE public.businesses ADD COLUMN address TEXT;
  END IF;
  
  -- Add city column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'businesses' AND column_name = 'city'
  ) THEN
    ALTER TABLE public.businesses ADD COLUMN city TEXT;
  END IF;
  
  -- Add state column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'businesses' AND column_name = 'state'
  ) THEN
    ALTER TABLE public.businesses ADD COLUMN state TEXT;
  END IF;
  
  -- Add postal_code column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'businesses' AND column_name = 'postal_code'
  ) THEN
    ALTER TABLE public.businesses ADD COLUMN postal_code TEXT;
  END IF;
  
  -- Add country column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'businesses' AND column_name = 'country'
  ) THEN
    ALTER TABLE public.businesses ADD COLUMN country TEXT DEFAULT 'United States';
  END IF;
  
  -- Check bookings table columns
  -- Add appointment_time column if it doesn't exist (and remove old time column if it exists)
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'bookings' AND column_name = 'appointment_time'
  ) THEN
    -- Add the new column
    ALTER TABLE public.bookings ADD COLUMN appointment_time TEXT;
    
    -- If old 'time' column exists, copy data and drop it
    IF EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_name = 'bookings' AND column_name = 'time'
    ) THEN
      UPDATE public.bookings SET appointment_time = time WHERE appointment_time IS NULL;
      ALTER TABLE public.bookings DROP COLUMN time;
    END IF;
  END IF;
  
  -- Add amount column to bookings if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'bookings' AND column_name = 'amount'
  ) THEN
    ALTER TABLE public.bookings ADD COLUMN amount DECIMAL(10,2);
  END IF;
  
  -- Add customer_phone column to bookings if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'bookings' AND column_name = 'customer_phone'
  ) THEN
    ALTER TABLE public.bookings ADD COLUMN customer_phone TEXT;
  END IF;
  
  -- Add notes column to bookings if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'bookings' AND column_name = 'notes'
  ) THEN
    ALTER TABLE public.bookings ADD COLUMN notes TEXT;
  END IF;
  
  -- Check customers table columns
  -- Add phone column to customers if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'customers' AND column_name = 'phone'
  ) THEN
    ALTER TABLE public.customers ADD COLUMN phone TEXT;
  END IF;
  
  -- Add notes column to customers if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'customers' AND column_name = 'notes'
  ) THEN
    ALTER TABLE public.customers ADD COLUMN notes TEXT;
  END IF;
  
  -- Check services table columns
  -- Add description column to services if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'services' AND column_name = 'description'
  ) THEN
    ALTER TABLE public.services ADD COLUMN description TEXT;
  END IF;
  
  -- Add price column to services if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'services' AND column_name = 'price'
  ) THEN
    ALTER TABLE public.services ADD COLUMN price DECIMAL(10,2) NOT NULL DEFAULT 0;
  END IF;
  
  -- Add duration_minutes column to services if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'services' AND column_name = 'duration_minutes'
  ) THEN
    ALTER TABLE public.services ADD COLUMN duration_minutes INTEGER NOT NULL DEFAULT 60;
  END IF;
  
  -- Add is_active column to services if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'services' AND column_name = 'is_active'
  ) THEN
    ALTER TABLE public.services ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT true;
  END IF;
END $$;

-- =====================================================
-- 5. SAMPLE DATA FOR DEVELOPMENT
-- =====================================================

-- Insert sample business (Dev Beauty Salon)
INSERT INTO public.businesses (owner_id, name, slug, email, phone, services, available_hours, timezone, description, website, address, city, state, postal_code, country)
VALUES (
  NULL, -- No owner_id for dev setup
  'Dev Beauty Salon',
  'dev-beauty-salon',
  'dev@flowbook.com',
  '+1-555-0100',
  '[
    {"name": "Haircut & Style", "price": 85, "duration": 60},
    {"name": "Color Treatment", "price": 150, "duration": 120},
    {"name": "Blowout", "price": 45, "duration": 45},
    {"name": "Consultation", "price": 0, "duration": 30}
  ]'::jsonb,
  '{
    "mon": {"open": "09:00", "close": "17:00"},
    "tue": {"open": "09:00", "close": "17:00"},
    "wed": {"open": "09:00", "close": "17:00"},
    "thu": {"open": "09:00", "close": "17:00"},
    "fri": {"open": "09:00", "close": "16:00"},
    "sat": null,
    "sun": null
  }'::jsonb,
  'America/New_York',
  'Professional beauty services for all your styling needs',
  'https://dev-beauty-salon.com',
  '123 Main Street',
  'New York',
  'NY',
  '10001',
  'United States'
)
ON CONFLICT (slug) DO NOTHING;

-- Get the business ID for sample data
DO $$
DECLARE
  dev_business_id UUID;
BEGIN
  SELECT id INTO dev_business_id FROM public.businesses WHERE slug = 'dev-beauty-salon';
  
  -- Insert sample customers
  INSERT INTO public.customers (business_id, name, email, phone, notes)
  VALUES 
    (dev_business_id, 'Sarah Johnson', 'sarah.johnson@example.com', '+1-555-0101', 'Prefers morning appointments'),
    (dev_business_id, 'Mike Chen', 'mike.chen@example.com', '+1-555-0102', 'New customer'),
    (dev_business_id, 'Emily Davis', 'emily.davis@example.com', '+1-555-0103', 'Loyal customer'),
    (dev_business_id, 'David Wilson', 'david.wilson@example.com', '+1-555-0104', 'Prefers afternoon slots'),
    (dev_business_id, 'Lisa Brown', 'lisa.brown@example.com', '+1-555-0105', 'Regular client')
  ON CONFLICT (business_id, email) DO NOTHING;

  -- Insert sample services
  INSERT INTO public.services (business_id, name, description, price, duration_minutes)
  VALUES 
    (dev_business_id, 'Haircut & Style', 'Professional haircut with styling', 85.00, 60),
    (dev_business_id, 'Color Treatment', 'Full hair coloring service', 150.00, 120),
    (dev_business_id, 'Blowout', 'Professional blow dry and styling', 45.00, 45),
    (dev_business_id, 'Consultation', 'Free consultation session', 0.00, 30)
  ON CONFLICT (business_id, name) DO NOTHING;

  -- Insert sample bookings
  INSERT INTO public.bookings (business_id, customer_name, customer_email, customer_phone, service, date, appointment_time, status, amount)
  VALUES 
    (dev_business_id, 'Sarah Johnson', 'sarah.johnson@example.com', '+1-555-0101', 'Haircut & Style', '2024-01-15', '10:00 AM', 'confirmed', 85.00),
    (dev_business_id, 'Mike Chen', 'mike.chen@example.com', '+1-555-0102', 'Consultation', '2024-01-15', '2:30 PM', 'pending', 0.00),
    (dev_business_id, 'Emily Davis', 'emily.davis@example.com', '+1-555-0103', 'Color Treatment', '2024-01-16', '11:00 AM', 'confirmed', 150.00),
    (dev_business_id, 'David Wilson', 'david.wilson@example.com', '+1-555-0104', 'Haircut & Style', '2024-01-16', '3:00 PM', 'cancelled', 85.00),
    (dev_business_id, 'Lisa Brown', 'lisa.brown@example.com', '+1-555-0105', 'Blowout', '2024-01-17', '9:00 AM', 'confirmed', 45.00),
    (dev_business_id, 'Sarah Johnson', 'sarah.johnson@example.com', '+1-555-0101', 'Color Treatment', '2024-01-18', '1:00 PM', 'pending', 150.00),
    (dev_business_id, 'Mike Chen', 'mike.chen@example.com', '+1-555-0102', 'Haircut & Style', '2024-01-19', '10:30 AM', 'confirmed', 85.00),
    (dev_business_id, 'Emily Davis', 'emily.davis@example.com', '+1-555-0103', 'Blowout', '2024-01-20', '2:00 PM', 'confirmed', 45.00)
  ON CONFLICT (business_id, customer_email, date, appointment_time) DO NOTHING;

END $$;

-- =====================================================
-- 6. HELPER FUNCTIONS
-- =====================================================

-- Function to get business statistics
CREATE OR REPLACE FUNCTION get_business_stats(business_uuid UUID)
RETURNS TABLE (
  total_bookings BIGINT,
  this_month_bookings BIGINT,
  total_revenue DECIMAL,
  this_month_revenue DECIMAL,
  total_customers BIGINT,
  average_rating DECIMAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(b.id)::BIGINT as total_bookings,
    COUNT(CASE WHEN b.date >= date_trunc('month', CURRENT_DATE) THEN b.id END)::BIGINT as this_month_bookings,
    COALESCE(SUM(b.amount), 0) as total_revenue,
    COALESCE(SUM(CASE WHEN b.date >= date_trunc('month', CURRENT_DATE) THEN b.amount ELSE 0 END), 0) as this_month_revenue,
    COUNT(DISTINCT b.customer_email)::BIGINT as total_customers,
    4.8::DECIMAL as average_rating -- Placeholder for now
  FROM public.bookings b
  WHERE b.business_id = business_uuid;
END;
$$ LANGUAGE plpgsql;

-- Function to get recent bookings
CREATE OR REPLACE FUNCTION get_recent_bookings(business_uuid UUID, limit_count INTEGER DEFAULT 10)
RETURNS TABLE (
  id UUID,
  customer_name TEXT,
  customer_email TEXT,
  service TEXT,
  date DATE,
  appointment_time TEXT,
  status TEXT,
  amount DECIMAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    b.id,
    b.customer_name,
    b.customer_email,
    b.service,
    b.date,
    b.appointment_time,
    b.status,
    b.amount
  FROM public.bookings b
  WHERE b.business_id = business_uuid
  ORDER BY b.date DESC, b.appointment_time DESC
  LIMIT limit_count;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- 7. VIEWS FOR EASIER QUERYING
-- =====================================================

-- View for business dashboard data
CREATE OR REPLACE VIEW business_dashboard AS
SELECT 
  b.id as business_id,
  b.name as business_name,
  b.slug,
  b.email as business_email,
  COUNT(book.id) as total_bookings,
  COUNT(CASE WHEN book.date >= date_trunc('month', CURRENT_DATE) THEN book.id END) as this_month_bookings,
  COALESCE(SUM(book.amount), 0) as total_revenue,
  COALESCE(SUM(CASE WHEN book.date >= date_trunc('month', CURRENT_DATE) THEN book.amount ELSE 0 END), 0) as this_month_revenue,
  COUNT(DISTINCT book.customer_email) as total_customers,
  COUNT(DISTINCT s.id) as total_services
FROM public.businesses b
LEFT JOIN public.bookings book ON b.id = book.business_id
LEFT JOIN public.services s ON b.id = s.business_id
GROUP BY b.id, b.name, b.slug, b.email;

-- View for booking details with business info
CREATE OR REPLACE VIEW booking_details AS
SELECT 
  book.id,
  book.business_id,
  b.name as business_name,
  book.customer_name,
  book.customer_email,
  book.customer_phone,
  book.service,
  book.date,
  book.appointment_time,
  book.status,
  book.amount,
  book.notes,
  book.created_at,
  book.updated_at
FROM public.bookings book
JOIN public.businesses b ON book.business_id = b.id;

-- =====================================================
-- 8. COMMENTS AND DOCUMENTATION
-- =====================================================

COMMENT ON TABLE public.businesses IS 'Stores business information and settings';
COMMENT ON TABLE public.bookings IS 'Stores customer bookings and appointments';
COMMENT ON TABLE public.customers IS 'Stores customer information for better management';
COMMENT ON TABLE public.services IS 'Stores business services and pricing';

COMMENT ON COLUMN public.businesses.services IS 'JSON array of services with name, price, and duration';
COMMENT ON COLUMN public.businesses.available_hours IS 'JSON object with day keys and open/close times';
COMMENT ON COLUMN public.bookings.status IS 'Booking status: pending, confirmed, cancelled, completed';

-- =====================================================
-- 9. FINAL SETUP COMPLETE
-- =====================================================

-- Display setup completion message
DO $$
BEGIN
  RAISE NOTICE 'FlowBook database setup completed successfully!';
  RAISE NOTICE 'Sample data has been inserted for development.';
  RAISE NOTICE 'You can now use the application with the dev business account.';
END $$; 