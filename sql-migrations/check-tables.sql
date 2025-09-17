-- Check if required tables exist
SELECT 
  table_name,
  CASE 
    WHEN table_name IS NOT NULL THEN 'EXISTS'
    ELSE 'MISSING'
  END as status
FROM information_schema.tables 
WHERE table_name IN ('service_categories', 'services', 'businesses')
  AND table_schema = 'public';

-- Check if service_categories table has the right structure
SELECT 
  column_name,
  data_type,
  is_nullable
FROM information_schema.columns 
WHERE table_name = 'service_categories' 
  AND table_schema = 'public'
ORDER BY ordinal_position;

-- Check if services table has category_id column
SELECT 
  column_name,
  data_type,
  is_nullable
FROM information_schema.columns 
WHERE table_name = 'services' 
  AND table_schema = 'public'
  AND column_name = 'category_id';

-- Check if there are any rows in service_categories
SELECT COUNT(*) as category_count FROM service_categories;

-- Check if there are any rows in services
SELECT COUNT(*) as service_count FROM services; 