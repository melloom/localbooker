const { createClient } = require('@supabase/supabase-js');

// Your Supabase credentials
const supabaseUrl = 'https://rppmidbkpagmpypbiaot.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJwcG1pZGJrcGFnbXB5cGJpYW90Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ2MDk3NTgsImV4cCI6MjA3MDE4NTc1OH0.GghFo2SgkMNTueJtcJEZcxkcYs';

// Create client with anon key
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkAndFixPageEnabled() {
  try {
    console.log('🔧 Checking current database state...');
    
    // First, let's see what businesses exist
    const { data: businesses, error: selectError } = await supabase
      .from('businesses')
      .select('*')
      .limit(3);
    
    if (selectError) {
      console.error('❌ Error fetching businesses:', selectError);
      return;
    }
    
    console.log('📊 Found businesses:', businesses.length);
    businesses.forEach(business => {
      console.log(`   - ${business.name} (${business.slug})`);
      console.log(`     page_enabled: ${business.page_enabled}`);
      console.log(`     has page_enabled field: ${'page_enabled' in business}`);
    });
    
    // Try to update a business to set page_enabled = true
    if (businesses.length > 0) {
      const firstBusiness = businesses[0];
      console.log(`\n🔄 Attempting to update ${firstBusiness.name}...`);
      
      const { error: updateError } = await supabase
        .from('businesses')
        .update({ page_enabled: true })
        .eq('id', firstBusiness.id);
      
      if (updateError) {
        console.log('⚠️  Update failed (column might not exist):', updateError.message);
        console.log('💡 You need to run the SQL manually in Supabase dashboard');
      } else {
        console.log('✅ Update successful!');
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

// Run the check
checkAndFixPageEnabled(); 