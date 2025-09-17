const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.log('Supabase credentials not found in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function runMigration() {
  console.log('Running simple content moderation migration...');
  
  try {
    // Create tables one by one
    console.log('Creating content_moderation_queue table...');
    const { error: queueError } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS public.content_moderation_queue (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          content TEXT NOT NULL,
          context TEXT NOT NULL CHECK (context IN ('business_name', 'service_name', 'customer_name', 'general')),
          business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE,
          service_id UUID REFERENCES public.services(id) ON DELETE CASCADE,
          user_id UUID,
          filter_result JSONB NOT NULL,
          status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'escalated')),
          moderator_id UUID,
          moderator_notes TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );
      `
    });
    
    if (queueError) {
      console.log('Queue table error:', queueError);
    } else {
      console.log('✓ content_moderation_queue table created');
    }

    console.log('Creating content_moderation_logs table...');
    const { error: logsError } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS public.content_moderation_logs (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          content TEXT NOT NULL,
          context TEXT NOT NULL CHECK (context IN ('business_name', 'service_name', 'customer_name', 'general')),
          business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE,
          service_id UUID REFERENCES public.services(id) ON DELETE CASCADE,
          user_id UUID,
          action TEXT NOT NULL CHECK (action IN ('approved', 'rejected', 'flagged', 'escalated')),
          filter_result JSONB NOT NULL,
          moderator_id UUID,
          moderator_notes TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );
      `
    });
    
    if (logsError) {
      console.log('Logs table error:', logsError);
    } else {
      console.log('✓ content_moderation_logs table created');
    }

    console.log('Creating content_filter_config table...');
    const { error: configError } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS public.content_filter_config (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
          strict_mode BOOLEAN NOT NULL DEFAULT false,
          allow_moderation BOOLEAN NOT NULL DEFAULT true,
          custom_blocked_words TEXT[] DEFAULT '{}',
          custom_allowed_words TEXT[] DEFAULT '{}',
          auto_approve_threshold DECIMAL(3,2) DEFAULT 0.3,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          UNIQUE(business_id)
        );
      `
    });
    
    if (configError) {
      console.log('Config table error:', configError);
    } else {
      console.log('✓ content_filter_config table created');
    }

    console.log('Migration completed successfully!');
    
  } catch (error) {
    console.error('Migration failed:', error);
  }
}

runMigration();