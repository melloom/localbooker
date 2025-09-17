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
      .select('id, device_trust_enabled')
      .eq('owner_id', userId)
      .single();

    if (businessError || !businessData) {
      return NextResponse.json(
        { success: false, error: 'Business not found' },
        { status: 404 }
      );
    }

    // Check if device trust is enabled for this business
    if (!businessData.device_trust_enabled) {
      return NextResponse.json({
        success: true,
        isTrusted: false,
        reason: 'Device trust disabled'
      });
    }

    // Check if device is trusted and not expired
    const { data: trustedDevice, error: deviceError } = await supabase
      .from('trusted_devices')
      .select('*')
      .eq('business_id', businessData.id)
      .eq('device_fingerprint', deviceFingerprint)
      .eq('is_active', true)
      .gte('trust_expires_at', new Date().toISOString())
      .single();

    if (deviceError && deviceError.code !== 'PGRST116') {
      console.error('Device check error:', deviceError);
      return NextResponse.json(
        { success: false, error: 'Failed to check device trust' },
        { status: 500 }
      );
    }

    const isTrusted = !!trustedDevice;

    // Update last_used_at if device is trusted
    if (isTrusted) {
      await supabase
        .from('trusted_devices')
        .update({ last_used_at: new Date().toISOString() })
        .eq('id', trustedDevice.id);
    }

    return NextResponse.json({
      success: true,
      isTrusted,
      device: isTrusted ? {
        id: trustedDevice.id,
        name: trustedDevice.device_name,
        lastUsed: trustedDevice.last_used_at,
        expiresAt: trustedDevice.trust_expires_at
      } : null
    });

  } catch (error) {
    console.error('Device trust check error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}