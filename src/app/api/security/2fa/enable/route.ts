import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { authenticator } from 'otplib';
import QRCode from 'qrcode';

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

    // Generate a new TOTP secret
    const secret = authenticator.generateSecret();
    
    // Generate QR code data
    const otpauthUrl = authenticator.keyuri(
      userId,
      'Schedulely',
      secret
    );

    // Generate QR code as data URL
    const qrCodeDataUrl = await QRCode.toDataURL(otpauthUrl);

    // Generate backup codes
    const backupCodes = generateBackupCodes();

    // Save 2FA configuration to database
    const { data: businessData, error: businessError } = await supabase
      .from('businesses')
      .select('id, name, owner_id')
      .eq('owner_id', userId)
      .single();

    if (businessError || !businessData) {
      return NextResponse.json(
        { success: false, error: 'Business not found for this user' },
        { status: 404 }
      );
    }

    // Update business with 2FA configuration
    const { error: updateError } = await supabase
      .from('businesses')
      .update({
        two_factor_secret: secret,
        two_factor_enabled: false, // Will be enabled after verification
        backup_codes: backupCodes,
        two_factor_setup_at: new Date().toISOString()
      })
      .eq('owner_id', userId);

    if (updateError) {
      console.error('Error updating user 2FA:', updateError);
      return NextResponse.json(
        { success: false, error: 'Failed to save 2FA configuration' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        secret,
        qrCode: qrCodeDataUrl,
        backupCodes,
        otpauthUrl
      }
    });

  } catch (error) {
    console.error('2FA enable error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

function generateBackupCodes(): string[] {
  const codes = [];
  for (let i = 0; i < 8; i++) {
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    codes.push(code);
  }
  return codes;
} 