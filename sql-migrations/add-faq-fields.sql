-- Add FAQ fields to businesses table
-- This script adds FAQ-related fields to the settings JSONB column

-- =====================================================
-- FAQ FIELDS SETUP FOR BUSINESSES TABLE
-- =====================================================

-- 1. Add FAQ fields to existing businesses that don't have them
UPDATE public.businesses
SET settings = jsonb_set(
  COALESCE(settings, '{}'::jsonb),
  '{general}',
  COALESCE(settings->'general', '{}'::jsonb) || '{
    "faq_question1": "",
    "faq_answer1": "",
    "faq_question2": "",
    "faq_answer2": "",
    "faq_question3": "",
    "faq_answer3": ""
  }'::jsonb
)
WHERE settings IS NULL
   OR settings = '{}'::jsonb
   OR NOT (settings ? 'general')
   OR NOT (settings->'general' ? 'faq_question1');

-- 2. Add page_show_faq column to businesses table if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'businesses' 
    AND column_name = 'page_show_faq'
  ) THEN
    ALTER TABLE public.businesses ADD COLUMN page_show_faq BOOLEAN DEFAULT false;
  END IF;
END $$;

-- 3. Update existing businesses to have page_show_faq set to false by default
UPDATE public.businesses 
SET page_show_faq = false 
WHERE page_show_faq IS NULL;

-- 4. Create index for better performance on FAQ toggle
CREATE INDEX IF NOT EXISTS idx_businesses_page_show_faq ON public.businesses(page_show_faq);

-- =====================================================
-- VERIFICATION QUERIES
-- =====================================================

-- Check which businesses have FAQ fields
SELECT 
  id,
  name,
  slug,
  page_show_faq,
  CASE 
    WHEN settings ? 'general' THEN 'Has general section'
    ELSE 'No general section'
  END as has_general,
  CASE 
    WHEN settings->'general' ? 'faq_question1' THEN 'Has FAQ fields'
    ELSE 'No FAQ fields'
  END as has_faq_fields,
  CASE 
    WHEN settings->'general'->'faq_question1' IS NOT NULL AND settings->'general'->'faq_question1' != '""' THEN 'Has FAQ content'
    ELSE 'No FAQ content'
  END as has_faq_content
FROM public.businesses
ORDER BY name;

-- Check FAQ content for a specific business (replace 'your-business-slug' with actual slug)
-- SELECT 
--   name,
--   page_show_faq,
--   settings->'general'->'faq_question1' as question1,
--   settings->'general'->'faq_answer1' as answer1,
--   settings->'general'->'faq_question2' as question2,
--   settings->'general'->'faq_answer2' as answer2,
--   settings->'general'->'faq_question3' as question3,
--   settings->'general'->'faq_answer3' as answer3
-- FROM public.businesses 
-- WHERE slug = 'your-business-slug';

-- =====================================================
-- SAMPLE FAQ DATA INSERTION (OPTIONAL)
-- =====================================================

-- Uncomment and modify the following to add sample FAQ data to a specific business
-- UPDATE public.businesses
-- SET 
--   page_show_faq = true,
--   settings = jsonb_set(
--     COALESCE(settings, '{}'::jsonb),
--     '{general}',
--     COALESCE(settings->'general', '{}'::jsonb) || '{
--       "faq_question1": "What services do you offer?",
--       "faq_answer1": "We offer a comprehensive range of professional services tailored to meet your needs. Browse our service categories to see all available options.",
--       "faq_question2": "How do I book an appointment?",
--       "faq_answer2": "Booking is easy! Simply select a service, choose your preferred date and time, and fill in your contact details. You will receive a confirmation once your appointment is scheduled.",
--       "faq_question3": "What is your cancellation policy?",
--       "faq_answer3": "We understand that sometimes you need to reschedule. Please contact us at least 24 hours before your appointment to avoid any cancellation fees."
--     }'::jsonb
--   )
-- WHERE slug = 'your-business-slug';

-- =====================================================
-- ROLLBACK SCRIPT (if needed)
-- =====================================================

-- To remove FAQ fields (uncomment if needed):
-- UPDATE public.businesses
-- SET settings = settings #- '{general,faq_question1}' #- '{general,faq_answer1}' #- '{general,faq_question2}' #- '{general,faq_answer2}' #- '{general,faq_question3}' #- '{general,faq_answer3}';

-- To remove page_show_faq column (uncomment if needed):
-- ALTER TABLE public.businesses DROP COLUMN IF EXISTS page_show_faq; 