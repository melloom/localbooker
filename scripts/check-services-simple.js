#!/usr/bin/env node

/**
 * Script to check services without category join
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkServicesSimple() {
  console.log('🔍 Checking services (simple)...\n');

  try {
    // Find your business
    const { data: business, error: businessError } = await supabase
      .from('businesses')
      .select('*')
      .eq('name', 'melvin.a.p.cruz')
      .single();

    if (businessError) {
      console.error('❌ Error finding business:', businessError.message);
      return;
    }

    console.log(`✅ Business: ${business.name} (${business.id})`);
    console.log(`   Owner ID: ${business.owner_id}`);

    // Check services table
    const { data: services, error: servicesError } = await supabase
      .from('services')
      .select('*')
      .eq('business_id', business.id)
      .order('name');

    if (servicesError) {
      console.error('❌ Error fetching services:', servicesError.message);
      return;
    }

    console.log(`\n📊 Services in services table: ${services.length}`);
    
    if (services.length > 0) {
      console.log('\nServices:');
      services.forEach((service, index) => {
        console.log(`${index + 1}. ${service.name}`);
        console.log(`   ID: ${service.id}`);
        console.log(`   Business ID: ${service.business_id}`);
        console.log(`   Price: $${service.price}`);
        console.log(`   Duration: ${service.duration_minutes}min`);
        console.log(`   Active: ${service.is_active}`);
        console.log(`   Category ID: ${service.category_id || 'None'}`);
        console.log('');
      });
    }

    // Check JSONB services
    console.log(`\n📊 JSONB Services: ${business.services?.length || 0}`);
    if (business.services && Array.isArray(business.services)) {
      business.services.forEach((service, index) => {
        console.log(`${index + 1}. ${service.name}: $${service.price}`);
      });
    }

    // Test the exact query the dashboard uses
    console.log('\n🔍 Testing dashboard query...');
    const { data: dashboardServices, error: dashboardError } = await supabase
      .from('services')
      .select('*')
      .eq('business_id', business.id)
      .order('name');

    if (dashboardError) {
      console.error('❌ Dashboard query error:', dashboardError.message);
    } else {
      console.log(`✅ Dashboard query result: ${dashboardServices.length} services`);
      console.log('   This is what the dashboard should see:');
      dashboardServices.forEach(service => {
        console.log(`   - ${service.name}: $${service.price}`);
      });
    }

  } catch (error) {
    console.error('❌ Error:', error);
  }
}

checkServicesSimple();