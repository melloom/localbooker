import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { authenticator } from 'otplib';

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

export async function POST(request: NextRequest) {
  try {
    const { userId, token } = await request.json();

    if (!userId || !token) {
      return NextResponse.json(
        { success: false, error: 'User ID and token are required' },
        { status: 400 }
      );
    }

    // Get business's 2FA secret from database
    const { data: businessData, error: businessError } = await supabase
      .from('businesses')
      .select('id, two_factor_secret, two_factor_enabled')
      .eq('owner_id', userId)
      .single();

    if (businessError || !businessData) {
      return NextResponse.json(
        { success: false, error: 'Business not found for this user' },
        { status: 404 }
      );
    }

    if (!businessData.two_factor_secret) {
      return NextResponse.json(
        { success: false, error: '2FA not set up for this business owner' },
        { status: 400 }
      );
    }

    if (businessData.two_factor_enabled) {
      return NextResponse.json(
        { success: false, error: '2FA is already enabled' },
        { status: 400 }
      );
    }

    // Verify the TOTP token
    const isValid = authenticator.verify({
      token,
      secret: businessData.two_factor_secret
    });

    if (!isValid) {
      return NextResponse.json(
        { success: false, error: 'Invalid verification code' },
        { status: 400 }
      );
    }

    // Enable 2FA for the business
    const { error: updateError } = await supabase
      .from('businesses')
      .update({
        two_factor_enabled: true,
        two_factor_verified_at: new Date().toISOString()
      })
      .eq('owner_id', userId);

    if (updateError) {
      console.error('Error enabling 2FA:', updateError);
      return NextResponse.json(
        { success: false, error: 'Failed to enable 2FA' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: '2FA verification successful'
    });

  } catch (error) {
    console.error('2FA verification error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
} 