-- Add page_enabled column to businesses table
-- This column controls whether the public booking page is live or in maintenance mode

ALTER TABLE public.businesses 
ADD COLUMN IF NOT EXISTS page_enabled BOOLEAN DEFAULT true;

-- Add comment to document the column
COMMENT ON COLUMN public.businesses.page_enabled IS 'Controls whether the public booking page is enabled (true) or disabled/maintenance mode (false)';

-- Add page content customization columns
ALTER TABLE public.businesses 
ADD COLUMN IF NOT EXISTS page_title TEXT,
ADD COLUMN IF NOT EXISTS page_description TEXT,
ADD COLUMN IF NOT EXISTS page_welcome_message TEXT,
ADD COLUMN IF NOT EXISTS page_template TEXT DEFAULT 'minimal';

-- Add comments to document the new columns
COMMENT ON COLUMN public.businesses.page_title IS 'Custom title for the public booking page (optional)';
COMMENT ON COLUMN public.businesses.page_description IS 'Custom description for the public booking page (optional)';
COMMENT ON COLUMN public.businesses.page_welcome_message IS 'Custom welcome message displayed on the public booking page (optional)';
COMMENT ON COLUMN public.businesses.page_template IS 'Template layout for the public booking page (modern, elegant, or minimal)';

-- Update existing businesses to have page_enabled = true by default
UPDATE public.businesses 
SET page_enabled = true 
WHERE page_enabled IS NULL; 