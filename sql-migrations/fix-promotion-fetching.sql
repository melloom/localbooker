-- Fix for promotion data not being fetched properly
-- This script addresses common issues with promotion data retrieval

-- Step 1: Check current promotion data structure
SELECT 
  'Current State' as step,
  id,
  name,
  slug,
  settings->'general'->'promo1_enabled' as promo1_enabled,
  settings->'general'->'promo1_title' as promo1_title,
  settings->'general'->'promo1_description' as promo1_description
FROM public.businesses 
WHERE slug = 'your-business-slug-here'  -- Replace with your actual business slug
LIMIT 1;

-- Step 2: Ensure the general section exists and has promotion structure
UPDATE public.businesses 
SET settings = jsonb_set(
  COALESCE(settings, '{}'::jsonb),
  '{general}',
  COALESCE(settings->'general', '{}'::jsonb) || '{
    "promo1_enabled": true,
    "promo1_title": "Your Promotion Title",
    "promo1_description": "Your promotion description",
    "promo1_discount": "Your discount offer",
    "promo1_valid_until": "Your validity period"
  }'::jsonb
)
WHERE slug = 'your-business-slug-here'  -- Replace with your actual business slug
  AND (
    settings IS NULL 
    OR settings = '{}'::jsonb 
    OR NOT (settings ? 'general')
    OR NOT (settings->'general' ? 'promo1_enabled')
  );

-- Step 3: Verify the fix worked
SELECT 
  'After Fix' as step,
  id,
  name,
  slug,
  settings->'general'->'promo1_enabled' as promo1_enabled,
  settings->'general'->'promo1_title' as promo1_title,
  settings->'general'->'promo1_description' as promo1_description
FROM public.businesses 
WHERE slug = 'your-business-slug-here'  -- Replace with your actual business slug
LIMIT 1;

-- Step 4: Check if there are any JSONB path issues
SELECT 
  'Path Check' as step,
  id,
  name,
  slug,
  jsonb_typeof(settings) as settings_type,
  jsonb_typeof(settings->'general') as general_type,
  CASE 
    WHEN settings ? 'general' THEN 
      jsonb_object_keys(settings->'general')
    ELSE '{}'::jsonb
  END as available_keys
FROM public.businesses 
WHERE slug = 'your-business-slug-here'  -- Replace with your actual business slug
LIMIT 1; 