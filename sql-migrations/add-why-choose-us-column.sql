-- Add page_show_why_choose_us column to businesses table
ALTER TABLE public.businesses 
ADD COLUMN IF NOT EXISTS page_show_why_choose_us BOOLEAN DEFAULT true;

-- Update existing records to have the default value
UPDATE public.businesses 
SET page_show_why_choose_us = true 
WHERE page_show_why_choose_us IS NULL;

-- Add comment to the column
COMMENT ON COLUMN public.businesses.page_show_why_choose_us IS 'Whether to show the Why Choose Us section on the public page'; 