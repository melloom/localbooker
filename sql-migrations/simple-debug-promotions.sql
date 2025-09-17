-- Simple debug script to check promotion data
-- Run this in your Supabase SQL Editor

-- 1. Check basic business info
SELECT 
  id,
  name,
  slug,
  page_show_offers,
  settings IS NOT NULL as has_settings
FROM public.businesses 
WHERE slug = 'your-business-slug-here'  -- Replace with your actual business slug
LIMIT 1;

-- 2. Check if settings field exists and has content
SELECT 
  id,
  name,
  slug,
  jsonb_typeof(settings) as settings_type,
  settings != '{}'::jsonb as has_content
FROM public.businesses 
WHERE slug = 'your-business-slug-here'
LIMIT 1;

-- 3. Check if general section exists
SELECT 
  id,
  name,
  slug,
  settings ? 'general' as has_general_section
FROM public.businesses 
WHERE slug = 'your-business-slug-here'
LIMIT 1;

-- 4. Check what keys exist in general section (if it exists)
SELECT 
  id,
  name,
  slug,
  jsonb_object_keys(settings->'general') as general_keys
FROM public.businesses 
WHERE slug = 'your-business-slug-here' 
  AND settings ? 'general'
LIMIT 1;

-- 5. Check promotion data directly
SELECT 
  id,
  name,
  slug,
  settings->'general'->'promo1_enabled' as promo1_enabled,
  settings->'general'->'promo1_title' as promo1_title,
  settings->'general'->'promo1_description' as promo1_description
FROM public.businesses 
WHERE slug = 'your-business-slug-here'
LIMIT 1;

-- 6. Show the complete settings structure (be careful with large data)
SELECT 
  id,
  name,
  slug,
  settings
FROM public.businesses 
WHERE slug = 'your-business-slug-here'
LIMIT 1; 