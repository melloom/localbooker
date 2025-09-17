-- Migration: Add service categories support
-- This migration adds the ability to organize services into categories

-- Create service_categories table
CREATE TABLE IF NOT EXISTS public.service_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  color TEXT DEFAULT '#3B82F6',
  icon TEXT DEFAULT '📋',
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(business_id, name)
);

-- Add category_id column to services table if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'services' AND column_name = 'category_id'
  ) THEN
    ALTER TABLE public.services ADD COLUMN category_id UUID REFERENCES public.service_categories(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_service_categories_business_id ON public.service_categories(business_id);
CREATE INDEX IF NOT EXISTS idx_service_categories_active ON public.service_categories(is_active);
CREATE INDEX IF NOT EXISTS idx_services_category_id ON public.services(category_id);

-- Create trigger for updated_at on service_categories
DROP TRIGGER IF EXISTS update_service_categories_updated_at ON public.service_categories;
CREATE TRIGGER update_service_categories_updated_at
BEFORE UPDATE ON public.service_categories
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable RLS on service_categories
ALTER TABLE public.service_categories ENABLE ROW LEVEL SECURITY;

-- Policies for service_categories
DROP POLICY IF EXISTS "owners_can_manage_service_categories" ON public.service_categories;
CREATE POLICY "owners_can_manage_service_categories"
ON public.service_categories
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.businesses b
    WHERE b.id = service_categories.business_id
      AND b.owner_id = auth.uid()
  )
);

-- Development-friendly policy for service_categories
DROP POLICY IF EXISTS "dev_can_manage_service_categories" ON public.service_categories;
CREATE POLICY "dev_can_manage_service_categories"
ON public.service_categories
FOR ALL
USING (auth.uid() IS NULL);

-- Insert some sample categories for existing businesses
INSERT INTO public.service_categories (business_id, name, description, color, icon, sort_order)
SELECT 
  b.id,
  'Consultation',
  'Initial consultation and assessment services',
  '#10B981',
  '💬',
  1
FROM public.businesses b
WHERE NOT EXISTS (
  SELECT 1 FROM public.service_categories sc WHERE sc.business_id = b.id AND sc.name = 'Consultation'
);

INSERT INTO public.service_categories (business_id, name, description, color, icon, sort_order)
SELECT 
  b.id,
  'Treatment',
  'Main treatment and service offerings',
  '#3B82F6',
  '🛠️',
  2
FROM public.businesses b
WHERE NOT EXISTS (
  SELECT 1 FROM public.service_categories sc WHERE sc.business_id = b.id AND sc.name = 'Treatment'
);

INSERT INTO public.service_categories (business_id, name, description, color, icon, sort_order)
SELECT 
  b.id,
  'Follow-up',
  'Follow-up and maintenance services',
  '#8B5CF6',
  '🔄',
  3
FROM public.businesses b
WHERE NOT EXISTS (
  SELECT 1 FROM public.service_categories sc WHERE sc.business_id = b.id AND sc.name = 'Follow-up'
);

-- Update existing services to assign them to appropriate categories based on their names
UPDATE public.services 
SET category_id = (
  SELECT sc.id 
  FROM public.service_categories sc 
  WHERE sc.business_id = services.business_id 
    AND sc.name = 'Consultation'
  LIMIT 1
)
WHERE services.name ILIKE '%consultation%' 
  OR services.name ILIKE '%assessment%'
  OR services.name ILIKE '%evaluation%'
  OR services.price = 0;

UPDATE public.services 
SET category_id = (
  SELECT sc.id 
  FROM public.service_categories sc 
  WHERE sc.business_id = services.business_id 
    AND sc.name = 'Treatment'
  LIMIT 1
)
WHERE services.name ILIKE '%treatment%' 
  OR services.name ILIKE '%therapy%'
  OR services.name ILIKE '%massage%'
  OR services.name ILIKE '%cleaning%'
  OR services.name ILIKE '%repair%'
  OR services.name ILIKE '%service%';

UPDATE public.services 
SET category_id = (
  SELECT sc.id 
  FROM public.service_categories sc 
  WHERE sc.business_id = services.business_id 
    AND sc.name = 'Follow-up'
  LIMIT 1
)
WHERE services.name ILIKE '%follow%' 
  OR services.name ILIKE '%maintenance%'
  OR services.name ILIKE '%check%';

-- Add comments for documentation
COMMENT ON TABLE public.service_categories IS 'Stores service categories for organizing business services';
COMMENT ON COLUMN public.services.category_id IS 'References the service category this service belongs to'; 