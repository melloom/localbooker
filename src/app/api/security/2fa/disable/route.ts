import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

export async function POST(request: NextRequest) {
  try {
    const { userId } = await request.json();

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Get business's current 2FA status
    const { data: businessData, error: businessError } = await supabase
      .from('businesses')
      .select('id, two_factor_enabled')
      .eq('owner_id', userId)
      .single();

    if (businessError || !businessData) {
      return NextResponse.json(
        { success: false, error: 'Business not found for this user' },
        { status: 404 }
      );
    }

    if (!businessData.two_factor_enabled) {
      return NextResponse.json(
        { success: false, error: '2FA is not enabled for this business owner' },
        { status: 400 }
      );
    }

    // Disable 2FA and remove configuration
    const { error: updateError } = await supabase
      .from('businesses')
      .update({
        two_factor_enabled: false,
        two_factor_secret: null,
        backup_codes: null,
        two_factor_setup_at: null,
        two_factor_verified_at: null
      })
      .eq('owner_id', userId);

    if (updateError) {
      console.error('Error disabling 2FA:', updateError);
      return NextResponse.json(
        { success: false, error: 'Failed to disable 2FA' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: '2FA disabled successfully'
    });

  } catch (error) {
    console.error('2FA disable error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
} 