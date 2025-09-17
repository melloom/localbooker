-- Fix the page_enabled issue for existing businesses
-- Run this in your Supabase SQL editor

-- Add page_enabled column if it doesn't exist
ALTER TABLE public.businesses 
ADD COLUMN IF NOT EXISTS page_enabled BOOLEAN DEFAULT true;

-- Update all existing businesses to have page_enabled = true
UPDATE public.businesses 
SET page_enabled = true 
WHERE page_enabled IS NULL;

-- Verify the changes
SELECT id, name, slug, page_enabled FROM public.businesses LIMIT 5; 