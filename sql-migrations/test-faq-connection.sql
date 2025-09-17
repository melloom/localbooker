-- Test FAQ Database Connection and Functionality
-- Run this after executing add-faq-fields.sql

-- =====================================================
-- TEST FAQ FUNCTIONALITY
-- =====================================================

-- 1. Check current FAQ status for all businesses
SELECT 
  name,
  slug,
  page_show_faq,
  CASE 
    WHEN page_show_faq THEN '✅ FAQ Enabled'
    ELSE '❌ FAQ Disabled'
  END as faq_status
FROM public.businesses
ORDER BY name;

-- 2. Check FAQ content structure for a specific business
-- Replace 'your-business-slug' with your actual business slug
SELECT 
  name,
  slug,
  page_show_faq,
  settings->'general'->'faq_question1' as question1,
  settings->'general'->'faq_answer1' as answer1,
  settings->'general'->'faq_question2' as question2,
  settings->'general'->'faq_answer2' as answer2,
  settings->'general'->'faq_question3' as question3,
  settings->'general'->'faq_answer3' as answer3
FROM public.businesses 
WHERE slug = 'melvinapcruz'; -- Change this to your business slug

-- 3. Enable FAQ for a specific business
-- UPDATE public.businesses 
-- SET page_show_faq = true 
-- WHERE slug = 'melvinapcruz'; -- Change this to your business slug

-- 4. Add sample FAQ content to a business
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
-- WHERE slug = 'melvinapcruz'; -- Change this to your business slug

-- 5. Verify the update worked
-- SELECT 
--   name,
--   page_show_faq,
--   settings->'general'->'faq_question1' as question1,
--   settings->'general'->'faq_answer1' as answer1
-- FROM public.businesses 
-- WHERE slug = 'melvinapcruz'; -- Change this to your business slug

-- =====================================================
-- TROUBLESHOOTING QUERIES
-- =====================================================

-- Check if page_show_faq column exists
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'businesses' 
AND column_name = 'page_show_faq';

-- Check if FAQ fields exist in settings
SELECT 
  name,
  slug,
  CASE 
    WHEN settings ? 'general' THEN 'Has general section'
    ELSE 'No general section'
  END as has_general,
  CASE 
    WHEN settings->'general' ? 'faq_question1' THEN 'Has FAQ fields'
    ELSE 'No FAQ fields'
  END as has_faq_fields
FROM public.businesses
WHERE slug = 'melvinapcruz'; -- Change this to your business slug

-- =====================================================
-- QUICK FAQ ENABLE/DISABLE
-- =====================================================

-- To quickly enable FAQ for your business:
-- UPDATE public.businesses SET page_show_faq = true WHERE slug = 'melvinapcruz';

-- To quickly disable FAQ for your business:
-- UPDATE public.businesses SET page_show_faq = false WHERE slug = 'melvinapcruz';

-- To check current status:
-- SELECT name, slug, page_show_faq FROM public.businesses WHERE slug = 'melvinapcruz'; 