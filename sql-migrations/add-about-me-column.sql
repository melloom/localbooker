-- Add About Me functionality to businesses table
-- Run this script in your Supabase SQL editor to add about me fields

-- Step 1: Add the about me columns
ALTER TABLE public.businesses ADD COLUMN IF NOT EXISTS page_about_me TEXT;
ALTER TABLE public.businesses ADD COLUMN IF NOT EXISTS page_show_about_me BOOLEAN DEFAULT true;

-- Step 2: Verify the columns were added
SELECT 
  column_name, 
  data_type, 
  is_nullable, 
  column_default
FROM information_schema.columns 
WHERE table_name = 'businesses' 
  AND column_name IN ('page_about_me', 'page_show_about_me');

-- Step 3: Show sample data to confirm it worked
SELECT 
  id, 
  name, 
  page_about_me,
  page_show_about_me
FROM public.businesses 
LIMIT 3;