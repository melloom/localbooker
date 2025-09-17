#!/usr/bin/env node

/**
 * Script to check services with categories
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

async function checkServicesWithCategories() {
  console.log('🔍 Checking services with categories...\n');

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

    // Check services table with categories
    const { data: services, error: servicesError } = await supabase
      .from('services')
      .select(`
        *,
        service_categories (
          id,
          name,
          color,
          icon
        )
      `)
      .eq('business_id', business.id)
      .order('name');

    if (servicesError) {
      console.error('❌ Error fetching services:', servicesError.message);
      return;
    }

    console.log(`\n📊 Services in services table: ${services.length}`);
    
    if (services.length > 0) {
      console.log('\nServices with categories:');
      services.forEach((service, index) => {
        console.log(`${index + 1}. ${service.name}`);
        console.log(`   Price: $${service.price}`);
        console.log(`   Duration: ${service.duration_minutes}min`);
        console.log(`   Active: ${service.is_active}`);
        console.log(`   Category: ${service.service_categories?.name || 'Uncategorized'}`);
        console.log(`   Category ID: ${service.category_id || 'None'}`);
        console.log('');
      });
    }

    // Check service categories
    const { data: categories, error: categoriesError } = await supabase
      .from('service_categories')
      .select('*')
      .eq('business_id', business.id)
      .order('name');

    if (categoriesError) {
      console.error('❌ Error fetching categories:', categoriesError.message);
    } else {
      console.log(`\n📊 Service Categories: ${categories.length}`);
      categories.forEach((category, index) => {
        console.log(`${index + 1}. ${category.name} (${category.icon})`);
        console.log(`   ID: ${category.id}`);
        console.log(`   Color: ${category.color}`);
        console.log(`   Active: ${category.is_active}`);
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

  } catch (error) {
    console.error('❌ Error:', error);
  }
}

checkServicesWithCategories();