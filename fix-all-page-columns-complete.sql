-- Complete Fix for All Missing Page Columns
-- This script adds ALL missing page-related columns to fix page customization features

-- Step 1: Add ALL missing page-related columns
ALTER TABLE public.businesses ADD COLUMN IF NOT EXISTS page_enabled BOOLEAN DEFAULT true;
ALTER TABLE public.businesses ADD COLUMN IF NOT EXISTS page_title TEXT;
ALTER TABLE public.businesses ADD COLUMN IF NOT EXISTS page_description TEXT;
ALTER TABLE public.businesses ADD COLUMN IF NOT EXISTS page_welcome_message TEXT;
ALTER TABLE public.businesses ADD COLUMN IF NOT EXISTS page_template TEXT DEFAULT 'minimal';
ALTER TABLE public.businesses ADD COLUMN IF NOT EXISTS page_header_photo TEXT;
ALTER TABLE public.businesses ADD COLUMN IF NOT EXISTS page_categories JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.businesses ADD COLUMN IF NOT EXISTS page_primary_color TEXT DEFAULT '#3B82F6';
ALTER TABLE public.businesses ADD COLUMN IF NOT EXISTS page_secondary_color TEXT DEFAULT '#1E40AF';
ALTER TABLE public.businesses ADD COLUMN IF NOT EXISTS page_accent_color TEXT DEFAULT '#60A5FA';
ALTER TABLE public.businesses ADD COLUMN IF NOT EXISTS page_show_hours BOOLEAN DEFAULT true;
ALTER TABLE public.businesses ADD COLUMN IF NOT EXISTS page_show_map BOOLEAN DEFAULT true;
ALTER TABLE public.businesses ADD COLUMN IF NOT EXISTS page_show_reviews BOOLEAN DEFAULT true;
ALTER TABLE public.businesses ADD COLUMN IF NOT EXISTS page_show_stats BOOLEAN DEFAULT true;
ALTER TABLE public.businesses ADD COLUMN IF NOT EXISTS page_show_contact BOOLEAN DEFAULT true;
ALTER TABLE public.businesses ADD COLUMN IF NOT EXISTS page_show_offers BOOLEAN DEFAULT true;
ALTER TABLE public.businesses ADD COLUMN IF NOT EXISTS page_show_social_proof BOOLEAN DEFAULT true;
ALTER TABLE public.businesses ADD COLUMN IF NOT EXISTS page_show_photo_gallery BOOLEAN DEFAULT true;
ALTER TABLE public.businesses ADD COLUMN IF NOT EXISTS page_show_why_choose_us BOOLEAN DEFAULT true;
ALTER TABLE public.businesses ADD COLUMN IF NOT EXISTS page_show_faq BOOLEAN DEFAULT false;
ALTER TABLE public.businesses ADD COLUMN IF NOT EXISTS maintenance_message TEXT DEFAULT 'This booking page is currently under maintenance. Please check back later or contact us directly.';

-- Step 2: Add the settings column if it doesn't exist
ALTER TABLE public.businesses ADD COLUMN IF NOT EXISTS settings JSONB DEFAULT '{}'::jsonb;

-- Step 3: Update existing businesses with default values
UPDATE public.businesses 
SET 
  page_enabled = COALESCE(page_enabled, true),
  page_template = COALESCE(page_template, 'minimal'),
  page_primary_color = COALESCE(page_primary_color, '#3B82F6'),
  page_secondary_color = COALESCE(page_secondary_color, '#1E40AF'),
  page_accent_color = COALESCE(page_accent_color, '#60A5FA'),
  page_show_hours = COALESCE(page_show_hours, true),
  page_show_map = COALESCE(page_show_map, true),
  page_show_reviews = COALESCE(page_show_reviews, true),
  page_show_stats = COALESCE(page_show_stats, true),
  page_show_contact = COALESCE(page_show_contact, true),
  page_show_offers = COALESCE(page_show_offers, true),
  page_show_social_proof = COALESCE(page_show_social_proof, true),
  page_show_photo_gallery = COALESCE(page_show_photo_gallery, true),
  page_show_why_choose_us = COALESCE(page_show_why_choose_us, true),
  page_show_faq = COALESCE(page_show_faq, false),
  page_categories = COALESCE(page_categories, '[]'::jsonb),
  maintenance_message = COALESCE(maintenance_message, 'This booking page is currently under maintenance. Please check back later or contact us directly.')
WHERE 
  page_enabled IS NULL OR 
  page_template IS NULL OR 
  page_primary_color IS NULL OR 
  page_secondary_color IS NULL OR 
  page_accent_color IS NULL OR 
  page_show_hours IS NULL OR 
  page_show_map IS NULL OR 
  page_show_reviews IS NULL OR 
  page_show_stats IS NULL OR 
  page_show_contact IS NULL OR 
  page_show_offers IS NULL OR 
  page_show_social_proof IS NULL OR 
  page_show_photo_gallery IS NULL OR 
  page_show_why_choose_us IS NULL OR 
  page_show_faq IS NULL OR
  page_categories IS NULL OR
  maintenance_message IS NULL;

-- Step 4: Verify all columns were added
SELECT 
  column_name, 
  data_type, 
  is_nullable, 
  column_default
FROM information_schema.columns 
WHERE table_name = 'businesses' 
  AND column_name LIKE 'page_%'
ORDER BY column_name;

-- Step 5: Show sample data to confirm it worked
SELECT 
  id, 
  name, 
  page_enabled,
  page_template,
  page_primary_color,
  page_show_hours,
  page_show_photo_gallery,
  page_show_why_choose_us,
  page_categories,
  maintenance_message
FROM public.businesses 
LIMIT 3;

-- Step 6: Show the complete table structure
SELECT 
  column_name, 
  data_type, 
  is_nullable, 
  column_default
FROM information_schema.columns 
WHERE table_name = 'businesses' 
ORDER BY column_name; 