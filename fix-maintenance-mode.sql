-- Fix Maintenance Mode Toggle
-- This script adds the missing page_enabled column to fix the maintenance mode toggle

-- Add the page_enabled column if it doesn't exist
ALTER TABLE public.businesses 
ADD COLUMN IF NOT EXISTS page_enabled BOOLEAN DEFAULT true;

-- Add comment to document the column
COMMENT ON COLUMN public.businesses.page_enabled IS 'Controls whether the public booking page is enabled (true) or disabled/maintenance mode (false)';

-- Update existing businesses to have page_enabled = true by default
UPDATE public.businesses 
SET page_enabled = true 
WHERE page_enabled IS NULL;

-- Verify the column was added
SELECT 
  column_name, 
  data_type, 
  is_nullable, 
  column_default
FROM information_schema.columns 
WHERE table_name = 'businesses' 
  AND column_name = 'page_enabled';

-- Show current status of businesses
SELECT 
  id, 
  name, 
  slug, 
  page_enabled,
  CASE 
    WHEN page_enabled THEN '🟢 Page is LIVE' 
    ELSE '🔴 Page is in MAINTENANCE MODE' 
  END as status
FROM public.businesses 
LIMIT 5; 