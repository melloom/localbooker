-- Test Trusted Devices Connection
-- Run this after running fix-trusted-devices.sql to verify everything is working

-- Check if the trusted_devices table exists and has the right structure
SELECT 
  'Table Structure' as test,
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'trusted_devices') 
    THEN '✅ trusted_devices table exists'
    ELSE '❌ trusted_devices table missing'
  END as result
UNION ALL
SELECT 
  'Required Columns' as test,
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'trusted_devices' AND column_name = 'device_fingerprint')
      AND EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'trusted_devices' AND column_name = 'business_id')
      AND EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'trusted_devices' AND column_name = 'owner_id')
    THEN '✅ All required columns exist'
    ELSE '❌ Missing required columns'
  END as result
UNION ALL
SELECT 
  'Business Columns' as test,
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'businesses' AND column_name = 'device_trust_enabled')
      AND EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'businesses' AND column_name = 'device_trust_settings')
    THEN '✅ Business device trust columns exist'
    ELSE '❌ Missing business device trust columns'
  END as result
UNION ALL
SELECT 
  'RLS Policies' as test,
  CASE 
    WHEN EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'trusted_devices') 
    THEN '✅ RLS policies created'
    ELSE '❌ RLS policies missing'
  END as result
UNION ALL
SELECT 
  'Indexes' as test,
  CASE 
    WHEN EXISTS (SELECT 1 FROM pg_indexes WHERE tablename = 'trusted_devices' AND indexname = 'idx_trusted_devices_business_id')
    THEN '✅ Performance indexes created'
    ELSE '❌ Performance indexes missing'
  END as result;

-- Test inserting a sample trusted device (this will fail if RLS is too restrictive)
-- Note: This is just a test - it will be cleaned up
DO $$
DECLARE
  test_business_id UUID;
  test_owner_id UUID;
BEGIN
  -- Get a sample business and owner for testing
  SELECT id, owner_id INTO test_business_id, test_owner_id 
  FROM businesses 
  LIMIT 1;
  
  IF test_business_id IS NOT NULL THEN
    -- Try to insert a test device
    INSERT INTO trusted_devices (
      business_id, 
      owner_id, 
      device_fingerprint, 
      device_name, 
      device_info, 
      trust_expires_at
    ) VALUES (
      test_business_id,
      test_owner_id,
      'test-fingerprint-' || gen_random_uuid()::text,
      'Test Device',
      '{"browser": "Test Browser", "os": "Test OS"}'::jsonb,
      NOW() + INTERVAL '30 days'
    );
    
    RAISE NOTICE '✅ Test device insertion successful - RLS policies working correctly';
    
    -- Clean up the test device
    DELETE FROM trusted_devices WHERE device_fingerprint LIKE 'test-fingerprint-%';
    RAISE NOTICE '✅ Test device cleaned up';
    
  ELSE
    RAISE NOTICE '⚠️ No businesses found to test with';
  END IF;
  
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE '❌ Test device insertion failed: %', SQLERRM;
END $$;

-- Show current trusted devices count
SELECT 
  'Current Status' as info,
  COUNT(*) as total_devices,
  COUNT(CASE WHEN is_active THEN 1 END) as active_devices,
  COUNT(CASE WHEN trust_expires_at > NOW() THEN 1 END) as non_expired_devices
FROM trusted_devices;

-- Show business device trust settings
SELECT 
  'Business Settings' as info,
  name as business_name,
  device_trust_enabled,
  device_trust_settings
FROM businesses 
LIMIT 3; 