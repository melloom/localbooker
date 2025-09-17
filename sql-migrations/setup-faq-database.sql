-- Simple FAQ Database Setup
-- Run this script in your Supabase SQL editor

-- 1. Add page_show_faq column if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'businesses' 
    AND column_name = 'page_show_faq'
  ) THEN
    ALTER TABLE public.businesses ADD COLUMN page_show_faq BOOLEAN DEFAULT false;
    RAISE NOTICE 'Added page_show_faq column';
  ELSE
    RAISE NOTICE 'page_show_faq column already exists';
  END IF;
END $$;

-- 2. Add FAQ fields to existing businesses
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

-- 3. Set default FAQ status to false for existing businesses
UPDATE public.businesses 
SET page_show_faq = false 
WHERE page_show_faq IS NULL;

-- 4. Show current status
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