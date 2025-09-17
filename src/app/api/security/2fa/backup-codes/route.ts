import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

export async function POST(request: NextRequest) {
  try {
    const { userId, backupCode } = await request.json();

    if (!userId || !backupCode) {
      return NextResponse.json(
        { success: false, error: 'User ID and backup code are required' },
        { status: 400 }
      );
    }

    // Get business's backup codes from database
    const { data: businessData, error: businessError } = await supabase
      .from('businesses')
      .select('id, backup_codes, two_factor_enabled')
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

    if (!businessData.backup_codes || !Array.isArray(businessData.backup_codes)) {
      return NextResponse.json(
        { success: false, error: 'No backup codes found' },
        { status: 400 }
      );
    }

    // Check if the backup code is valid
    const codeIndex = businessData.backup_codes.indexOf(backupCode);
    if (codeIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'Invalid backup code' },
        { status: 400 }
      );
    }

    // Remove the used backup code
    const updatedBackupCodes = [...businessData.backup_codes];
    updatedBackupCodes.splice(codeIndex, 1);

    // Update the business's backup codes
    const { error: updateError } = await supabase
      .from('businesses')
      .update({
        backup_codes: updatedBackupCodes
      })
      .eq('owner_id', userId);

    if (updateError) {
      console.error('Error updating backup codes:', updateError);
      return NextResponse.json(
        { success: false, error: 'Failed to update backup codes' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Backup code verified successfully',
      remainingCodes: updatedBackupCodes.length
    });

  } catch (error) {
    console.error('Backup code verification error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
} 