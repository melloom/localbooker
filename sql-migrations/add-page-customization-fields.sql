-- Add Page Customization Fields to Businesses Table
-- This script adds the missing page customization fields that are referenced in the dashboard

-- Add page customization columns to the businesses table
ALTER TABLE public.businesses 
ADD COLUMN IF NOT EXISTS page_title TEXT,
ADD COLUMN IF NOT EXISTS page_description TEXT,
ADD COLUMN IF NOT EXISTS page_welcome_message TEXT;

-- Add comments for documentation
COMMENT ON COLUMN public.businesses.page_title IS 'Custom title for the booking page. If empty, uses business name.';
COMMENT ON COLUMN public.businesses.page_description IS 'Custom description for the booking page that appears below the title.';
COMMENT ON COLUMN public.businesses.page_welcome_message IS 'Welcome message displayed on the booking page.';

-- Update any existing businesses with default values if they don't have these fields set
UPDATE public.businesses 
SET 
  page_title = COALESCE(page_title, ''),
  page_description = COALESCE(page_description, ''),
  page_welcome_message = COALESCE(page_welcome_message, '')
WHERE page_title IS NULL OR page_description IS NULL OR page_welcome_message IS NULL;

RAISE NOTICE 'Page customization fields added to businesses table successfully!';