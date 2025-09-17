#!/usr/bin/env node

/**
 * Script to check a specific user's business and services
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

async function checkUserBusiness() {
  console.log('🔍 Checking your user business and services...\n');

  try {
    // Get all businesses with their owner info
    const { data: businesses, error: businessesError } = await supabase
      .from('businesses')
      .select('*')
      .not('owner_id', 'is', null);

    if (businessesError) {
      console.error('❌ Error fetching businesses:', businessesError.message);
      return;
    }

    console.log('📊 All user businesses:');
    businesses.forEach((business, index) => {
      console.log(`${index + 1}. ${business.name}`);
      console.log(`   ID: ${business.id}`);
      console.log(`   Owner ID: ${business.owner_id}`);
      console.log(`   Email: ${business.email}`);
      console.log(`   JSONB Services: ${business.services?.length || 0}`);
      console.log('');
    });

    // Check services table for each business
    console.log('📊 Services in services table by business:');
    for (const business of businesses) {
      const { data: services, error: servicesError } = await supabase
        .from('services')
        .select('*')
        .eq('business_id', business.id);

      if (servicesError) {
        console.log(`❌ Error fetching services for ${business.name}:`, servicesError.message);
      } else {
        console.log(`${business.name}: ${services.length} services`);
        if (services.length > 0) {
          services.forEach(service => {
            console.log(`   - ${service.name}: $${service.price} (${service.duration_minutes}min)`);
          });
        }
      }
      console.log('');
    }

    // Check bookings for each business
    console.log('📊 Bookings by business:');
    for (const business of businesses) {
      const { data: bookings, error: bookingsError } = await supabase
        .from('bookings')
        .select('*')
        .eq('business_id', business.id);

      if (bookingsError) {
        console.log(`❌ Error fetching bookings for ${business.name}:`, bookingsError.message);
      } else {
        console.log(`${business.name}: ${bookings.length} bookings`);
        if (bookings.length > 0) {
          bookings.slice(0, 3).forEach(booking => {
            console.log(`   - ${booking.customer_name}: ${booking.service} on ${booking.date}`);
          });
        }
      }
      console.log('');
    }

  } catch (error) {
    console.error('❌ Error:', error);
  }
}

checkUserBusiness();