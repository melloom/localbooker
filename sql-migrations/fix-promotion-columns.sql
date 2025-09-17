-- Fix for missing promotion columns in settings.general JSONB field
-- Run this script in your Supabase SQL editor to fix the promotion display issue

-- Step 1: Update existing businesses to have the proper promotion structure in settings.general
UPDATE public.businesses 
SET settings = jsonb_set(
  COALESCE(settings, '{}'::jsonb),
  '{general}',
  COALESCE(settings->'general', '{}'::jsonb) || '{
    "promo1_enabled": false,
    "promo1_title": "",
    "promo1_description": "",
    "promo1_discount": "",
    "promo1_valid_until": "",
    "promo2_enabled": false,
    "promo2_title": "",
    "promo2_description": "",
    "promo2_discount": "",
    "promo2_valid_until": "",
    "promo3_enabled": false,
    "promo3_title": "",
    "promo3_description": "",
    "promo3_discount": "",
    "promo3_valid_until": ""
  }'::jsonb
)
WHERE settings IS NULL 
   OR settings = '{}'::jsonb 
   OR NOT (settings ? 'general')
   OR NOT (settings->'general' ? 'promo1_enabled');

-- Step 2: Verify the structure was created correctly
SELECT 
  id,
  name,
  slug,
  settings->'general'->'promo1_enabled' as promo1_enabled,
  settings->'general'->'promo1_title' as promo1_title,
  settings->'general'->'promo1_description' as promo1_description
FROM public.businesses 
LIMIT 5;

-- Step 3: Show the complete settings structure for verification
SELECT 
  id,
  name,
  settings
FROM public.businesses 
LIMIT 3; 