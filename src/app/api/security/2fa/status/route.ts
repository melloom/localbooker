import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Get business's 2FA status from database
    const { data: businessData, error: businessError } = await supabase
      .from('businesses')
      .select('id, two_factor_enabled, two_factor_setup_at, two_factor_verified_at')
      .eq('owner_id', userId)
      .single();

    if (businessError || !businessData) {
      return NextResponse.json(
        { success: false, error: 'Business not found for this user' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        enabled: userData.two_factor_enabled || false,
        setupAt: userData.two_factor_setup_at,
        verifiedAt: userData.two_factor_verified_at
      }
    });

  } catch (error) {
    console.error('2FA status check error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
} 