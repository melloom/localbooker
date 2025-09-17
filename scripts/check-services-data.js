#!/usr/bin/env node

/**
 * Script to check services data in the database
 * This will help diagnose why services are showing as 0
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase environment variables');
  console.error('Please check your .env.local file');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkServicesData() {
  console.log('🔍 Checking services data in your database...\n');

  try {
    // Check if services table exists and has data
    console.log('1. Checking services table...');
    const { data: servicesTableData, error: servicesTableError } = await supabase
      .from('services')
      .select('*');

    if (servicesTableError) {
      console.log('❌ Services table error:', servicesTableError.message);
      console.log('   This might mean the services table doesn\'t exist yet');
    } else {
      console.log(`✅ Services table exists with ${servicesTableData.length} services`);
      if (servicesTableData.length > 0) {
        console.log('   Sample services:');
        servicesTableData.slice(0, 3).forEach(service => {
          console.log(`   - ${service.name}: $${service.price} (${service.duration_minutes}min)`);
        });
      }
    }

    // Check businesses table for JSONB services
    console.log('\n2. Checking businesses table for JSONB services...');
    const { data: businessesData, error: businessesError } = await supabase
      .from('businesses')
      .select('id, name, services');

    if (businessesError) {
      console.log('❌ Businesses table error:', businessesError.message);
    } else {
      console.log(`✅ Found ${businessesData.length} businesses`);
      
      businessesData.forEach(business => {
        const jsonbServices = business.services && Array.isArray(business.services) ? business.services : [];
        console.log(`   Business: ${business.name} (${business.id})`);
        console.log(`   JSONB Services: ${jsonbServices.length} services`);
        
        if (jsonbServices.length > 0) {
          console.log('   Sample JSONB services:');
          jsonbServices.slice(0, 3).forEach(service => {
            console.log(`   - ${service.name}: $${service.price || 'N/A'}`);
          });
        }
      });
    }

    // Check for any user's business specifically
    console.log('\n3. Checking for user businesses...');
    const { data: userBusinesses, error: userBusinessError } = await supabase
      .from('businesses')
      .select('*')
      .not('owner_id', 'is', null);

    if (userBusinessError) {
      console.log('❌ Error fetching user businesses:', userBusinessError.message);
    } else {
      console.log(`✅ Found ${userBusinesses.length} user-owned businesses`);
      
      userBusinesses.forEach(business => {
        const jsonbServices = business.services && Array.isArray(business.services) ? business.services : [];
        console.log(`   User Business: ${business.name} (Owner: ${business.owner_id})`);
        console.log(`   JSONB Services: ${jsonbServices.length} services`);
        
        if (jsonbServices.length > 0) {
          console.log('   Services in JSONB:');
          jsonbServices.forEach(service => {
            console.log(`   - ${service.name}: $${service.price || 'N/A'}`);
          });
        }
      });
    }

    console.log('\n📊 Summary:');
    console.log(`- Services table: ${servicesTableData?.length || 0} services`);
    console.log(`- Total businesses: ${businessesData?.length || 0}`);
    console.log(`- User businesses: ${userBusinesses?.length || 0}`);
    
    const totalJsonbServices = businessesData?.reduce((sum, business) => {
      const services = business.services && Array.isArray(business.services) ? business.services : [];
      return sum + services.length;
    }, 0) || 0;
    
    console.log(`- Total JSONB services: ${totalJsonbServices}`);

    if (totalJsonbServices > 0 && (servicesTableData?.length || 0) === 0) {
      console.log('\n💡 Recommendation:');
      console.log('   Your services are stored in the businesses.services JSONB field.');
      console.log('   The dashboard is now updated to check both locations.');
      console.log('   You may want to migrate services to the services table for better management.');
    }

  } catch (error) {
    console.error('❌ Error checking services data:', error);
  }
}

checkServicesData();