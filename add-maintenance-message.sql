-- Add maintenance_message column to businesses table
-- This allows businesses to customize their maintenance mode message

ALTER TABLE public.businesses 
ADD COLUMN IF NOT EXISTS maintenance_message TEXT DEFAULT 'This booking page is currently under maintenance. Please check back later or contact us directly.';

-- Add comment to document the column
COMMENT ON COLUMN public.businesses.maintenance_message IS 'Custom message displayed when the page is in maintenance mode';

-- Update existing businesses with default maintenance message
UPDATE public.businesses 
SET maintenance_message = 'This booking page is currently under maintenance. Please check back later or contact us directly.'
WHERE maintenance_message IS NULL;

-- Verify the column was added
SELECT 
  column_name, 
  data_type, 
  is_nullable, 
  column_default
FROM information_schema.columns 
WHERE table_name = 'businesses' 
  AND column_name = 'maintenance_message';

-- Show sample data
SELECT 
  id, 
  name, 
  page_enabled,
  maintenance_message
FROM public.businesses 
LIMIT 3; 