const { createClient } = require('@supabase/supabase-js');

// Your Supabase credentials
const supabaseUrl = 'https://rppmidbkpagmpypbiaot.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'YOUR_SERVICE_ROLE_KEY_HERE';

// Create client with service role key for admin operations
const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function fixPageEnabled() {
  try {
    console.log('🔧 Starting to fix page_enabled issue...');
    
    // Add page_enabled column if it doesn't exist
    console.log('📝 Adding page_enabled column...');
    const { error: alterError } = await supabase.rpc('exec_sql', {
      sql: `
        ALTER TABLE public.businesses 
        ADD COLUMN IF NOT EXISTS page_enabled BOOLEAN DEFAULT true;
      `
    });
    
    if (alterError) {
      console.log('⚠️  Could not add column (might already exist):', alterError.message);
    } else {
      console.log('✅ page_enabled column added successfully');
    }
    
    // Update existing businesses to have page_enabled = true
    console.log('🔄 Updating existing businesses...');
    const { error: updateError } = await supabase.rpc('exec_sql', {
      sql: `
        UPDATE public.businesses 
        SET page_enabled = true 
        WHERE page_enabled IS NULL;
      `
    });
    
    if (updateError) {
      console.log('⚠️  Could not update businesses:', updateError.message);
    } else {
      console.log('✅ Businesses updated successfully');
    }
    
    // Verify the changes
    console.log('🔍 Verifying changes...');
    const { data: businesses, error: selectError } = await supabase
      .from('businesses')
      .select('id, name, slug, page_enabled')
      .limit(5);
    
    if (selectError) {
      console.log('❌ Error verifying changes:', selectError.message);
    } else {
      console.log('✅ Verification successful. Sample businesses:');
      businesses.forEach(business => {
        console.log(`   - ${business.name} (${business.slug}): page_enabled = ${business.page_enabled}`);
      });
    }
    
    console.log('🎉 Fix completed!');
    
  } catch (error) {
    console.error('❌ Error running fix:', error);
  }
}

// Run the fix
fixPageEnabled(); 