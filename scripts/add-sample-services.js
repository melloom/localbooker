#!/usr/bin/env node

/**
 * Script to add sample services to a user's business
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

// Sample services to add
const sampleServices = [
  {
    name: 'Haircut & Style',
    description: 'Professional haircut and styling',
    price: 45.00,
    duration_minutes: 60,
    is_active: true
  },
  {
    name: 'Hair Color',
    description: 'Full hair coloring service',
    price: 85.00,
    duration_minutes: 120,
    is_active: true
  },
  {
    name: 'Blowout',
    description: 'Professional blow dry and styling',
    price: 35.00,
    duration_minutes: 45,
    is_active: true
  },
  {
    name: 'Manicure',
    description: 'Professional nail care and polish',
    price: 25.00,
    duration_minutes: 45,
    is_active: true
  },
  {
    name: 'Pedicure',
    description: 'Professional foot care and polish',
    price: 40.00,
    duration_minutes: 60,
    is_active: true
  },
  {
    name: 'Facial',
    description: 'Deep cleansing and moisturizing facial',
    price: 65.00,
    duration_minutes: 75,
    is_active: true
  }
];

async function addSampleServices() {
  console.log('🔍 Adding sample services to your business...\n');

  try {
    // Find your business (melvin.a.p.cruz)
    const { data: businesses, error: businessesError } = await supabase
      .from('businesses')
      .select('*')
      .eq('name', 'melvin.a.p.cruz')
      .single();

    if (businessesError) {
      console.error('❌ Error finding your business:', businessesError.message);
      return;
    }

    console.log(`✅ Found your business: ${businesses.name} (${businesses.id})`);

    // Add services to the services table
    console.log('\n📝 Adding services to services table...');
    const servicesWithBusinessId = sampleServices.map(service => ({
      ...service,
      business_id: businesses.id
    }));

    const { data: insertedServices, error: insertError } = await supabase
      .from('services')
      .insert(servicesWithBusinessId)
      .select();

    if (insertError) {
      console.error('❌ Error inserting services:', insertError.message);
      return;
    }

    console.log(`✅ Successfully added ${insertedServices.length} services:`);
    insertedServices.forEach(service => {
      console.log(`   - ${service.name}: $${service.price} (${service.duration_minutes}min)`);
    });

    // Also update the JSONB services field for backward compatibility
    console.log('\n📝 Updating JSONB services field...');
    const jsonbServices = sampleServices.map(service => ({
      name: service.name,
      price: service.price,
      duration: service.duration_minutes
    }));

    const { error: updateError } = await supabase
      .from('businesses')
      .update({ services: jsonbServices })
      .eq('id', businesses.id);

    if (updateError) {
      console.error('❌ Error updating JSONB services:', updateError.message);
    } else {
      console.log('✅ Successfully updated JSONB services field');
    }

    console.log('\n🎉 Your business now has services!');
    console.log('   The dashboard should now show the correct service count.');

  } catch (error) {
    console.error('❌ Error:', error);
  }
}

addSampleServices();