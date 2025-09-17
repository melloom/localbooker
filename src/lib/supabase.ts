import { createClient } from '@supabase/supabase-js'

// Get Supabase configuration from environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

// Validate environment variables
if (!supabaseUrl || supabaseUrl === 'your_supabase_url_here') {
  console.error('❌ NEXT_PUBLIC_SUPABASE_URL is not configured properly')
  console.error('Please set NEXT_PUBLIC_SUPABASE_URL in your .env.local file')
  throw new Error('NEXT_PUBLIC_SUPABASE_URL is required')
}

if (!supabaseAnonKey || supabaseAnonKey === 'your_supabase_anon_key_here') {
  console.error('❌ NEXT_PUBLIC_SUPABASE_ANON_KEY is not configured properly')
  console.error('Please set NEXT_PUBLIC_SUPABASE_ANON_KEY in your .env.local file')
  throw new Error('NEXT_PUBLIC_SUPABASE_ANON_KEY is required')
}

// Validate URL format
try {
  new URL(supabaseUrl)
} catch (error) {
  console.error('❌ Invalid Supabase URL format:', supabaseUrl)
  throw new Error('Invalid Supabase URL format')
}

// Development logging
if (process.env.NODE_ENV === 'development') {
  console.log('✅ Initializing Supabase client with URL:', supabaseUrl)
  console.log('✅ Supabase anon key available:', !!supabaseAnonKey)
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Function to test the Supabase connection
export const testSupabaseConnection = async () => {
  try {
    const { data, error } = await supabase.from('service_categories').select('count').limit(1)
    if (error) {
      console.error('Supabase connection test failed:', error)
      return false
    } else {
      console.log('Supabase connection test successful')
      return true
    }
  } catch (err) {
    console.error('Supabase connection test exception:', err)
    return false
  }
} 