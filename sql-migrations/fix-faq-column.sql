-- Fix: Add missing page_show_faq column
-- Run this first to create the column

-- Add page_show_faq column to businesses table
ALTER TABLE public.businesses ADD COLUMN IF NOT EXISTS page_show_faq BOOLEAN DEFAULT false;

-- Set default value for existing records
UPDATE public.businesses 
SET page_show_faq = false 
WHERE page_show_faq IS NULL;

-- Verify the column was added
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'businesses' 
AND column_name = 'page_show_faq';

-- Now you can check FAQ status
SELECT name, slug, page_show_faq FROM public.businesses WHERE slug = 'melvinapcruz'; 