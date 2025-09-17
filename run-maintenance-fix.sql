-- Fix Maintenance Mode - Add missing column and test functionality

-- Step 1: Add maintenance_message column
ALTER TABLE public.businesses 
ADD COLUMN IF NOT EXISTS maintenance_message TEXT DEFAULT 'This booking page is currently under maintenance. Please check back later or contact us directly.';

-- Step 2: Verify the column was added
SELECT 
  column_name, 
  data_type, 
  is_nullable, 
  column_default
FROM information_schema.columns 
WHERE table_name = 'businesses' 
  AND column_name = 'maintenance_message';

-- Step 3: Show current business status
SELECT 
  id, 
  name, 
  slug, 
  page_enabled,
  maintenance_message,
  CASE 
    WHEN page_enabled THEN '🟢 Page is LIVE' 
    ELSE '🔴 Page is in MAINTENANCE MODE' 
  END as status
FROM public.businesses 
LIMIT 5;

-- Step 4: Test - Set a business to maintenance mode (optional)
-- Uncomment the line below if you want to test maintenance mode
-- UPDATE public.businesses SET page_enabled = false WHERE slug = 'your-business-slug';

-- Step 5: Show final status
SELECT 
  name, 
  slug, 
  page_enabled,
  CASE 
    WHEN page_enabled THEN '🟢 LIVE' 
    ELSE '🔴 MAINTENANCE' 
  END as status
FROM public.businesses; 