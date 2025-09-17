import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

export async function POST(request: NextRequest) {
  try {
    const { userId, deviceFingerprint } = await request.json();

    if (!userId || !deviceFingerprint) {
      return NextResponse.json(
        { success: false, error: 'User ID and device fingerprint are required' },
        { status: 400 }
      );
    }

    // Get the business for this user
    const { data: businessData, error: businessError } = await supabase
      .from('businesses')
      .select('id')
      .eq('owner_id', userId)
      .single();

    if (businessError || !businessData) {
      return NextResponse.json(
        { success: false, error: 'Business not found' },
        { status: 404 }
      );
    }

    // Remove trust from the device
    const { error: untrustError } = await supabase
      .from('trusted_devices')
      .update({ is_active: false })
      .eq('business_id', businessData.id)
      .eq('device_fingerprint', deviceFingerprint);

    if (untrustError) {
      console.error('Device untrust error:', untrustError);
      return NextResponse.json(
        { success: false, error: 'Failed to untrust device' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Device trust removed successfully'
    });

  } catch (error) {
    console.error('Device untrust error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}