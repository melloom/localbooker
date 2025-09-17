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
  services JSONB NOT NULL DEFAULT '[]', -- [{ name, price }]
  available_hours JSONB NOT NULL DEFAULT '{}'::jsonb, -- { mon: {open:"09:00", close:"17:00"}, ... }
  timezone TEXT NOT NULL DEFAULT 'UTC',
  logo_url TEXT,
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
  time TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_businesses_slug ON public.businesses(slug);
CREATE INDEX IF NOT EXISTS idx_bookings_business_date ON public.bookings(business_id, date);

-- Triggers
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

-- RLS
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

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

-- Seed data for quick testing
INSERT INTO public.businesses (owner_id, name, slug, email, phone, services, available_hours, timezone, logo_url)
VALUES (
  NULL,
  'Mike''s Plumbing',
  'mikes-plumbing',
  'mike@example.com',
  '+15555550123',
  '[{"name":"Drain Cleaning","price":120},{"name":"Leak Repair","price":90}]',
  '{"mon":{"open":"09:00","close":"17:00"},"tue":{"open":"09:00","close":"17:00"},"wed":{"open":"09:00","close":"17:00"},"thu":{"open":"09:00","close":"17:00"},"fri":{"open":"09:00","close":"16:00"},"sat":null,"sun":null}'::jsonb,
  'America/New_York',
  NULL
)
ON CONFLICT (slug) DO NOTHING;