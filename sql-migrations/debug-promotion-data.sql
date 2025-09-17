-- Debug script to see what promotion data actually exists in your database
-- Run this in your Supabase SQL Editor to see the current state

-- Check the overall settings structure
SELECT 
  id,
  name,
  slug,
  settings IS NOT NULL as has_settings,
  settings != '{}'::jsonb as settings_not_empty,
  settings ? 'general' as has_general,
  CASE 
    WHEN settings ? 'general' THEN 
      array_to_string(jsonb_object_keys(settings->'general'), ', ')
    ELSE 'No general section'
  END as general_keys
FROM public.businesses 
LIMIT 5;

-- Check if promotion fields exist in general settings
SELECT 
  id,
  name,
  slug,
  settings->'general'->'promo1_enabled' as promo1_enabled,
  settings->'general'->'promo1_title' as promo1_title,
  settings->'general'->'promo1_description' as promo1_description,
  settings->'general'->'promo1_discount' as promo1_discount,
  settings->'general'->'promo1_valid_until' as promo1_valid_until
FROM public.businesses 
WHERE slug = 'your-business-slug-here'  -- Replace with your actual business slug
LIMIT 1;

-- Check the complete settings structure for your business
SELECT 
  id,
  name,
  slug,
  settings
FROM public.businesses 
WHERE slug = 'your-business-slug-here'  -- Replace with your actual business slug
LIMIT 1;

-- Check if there are any businesses with promotion data
SELECT 
  id,
  name,
  slug,
  settings->'general'->'promo1_enabled' as promo1_enabled,
  settings->'general'->'promo1_title' as promo1_title
FROM public.businesses 
WHERE settings->'general'->'promo1_enabled' = 'true'
   OR settings->'general'->'promo1_title' IS NOT NULL
   OR settings->'general'->'promo1_title' != ''
LIMIT 10; 