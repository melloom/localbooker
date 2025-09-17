-- Quick fix for missing page_show_photo_gallery column
-- Run this script in your Supabase SQL editor to fix the error

-- Step 1: Add the missing columns
ALTER TABLE public.businesses ADD COLUMN IF NOT EXISTS page_show_photo_gallery BOOLEAN DEFAULT true;
ALTER TABLE public.businesses ADD COLUMN IF NOT EXISTS page_show_why_choose_us BOOLEAN DEFAULT true;

-- Step 2: Update existing businesses to have the default values
UPDATE public.businesses 
SET 
  page_show_photo_gallery = true,
  page_show_why_choose_us = true
WHERE page_show_photo_gallery IS NULL OR page_show_why_choose_us IS NULL;

-- Step 3: Verify the columns were added
SELECT 
  column_name, 
  data_type, 
  is_nullable, 
  column_default
FROM information_schema.columns 
WHERE table_name = 'businesses' 
  AND column_name IN ('page_show_photo_gallery', 'page_show_why_choose_us');

-- Step 4: Show sample data to confirm it worked
SELECT 
  id, 
  name, 
  page_show_photo_gallery,
  page_show_why_choose_us
FROM public.businesses 
LIMIT 3; 