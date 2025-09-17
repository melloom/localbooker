import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

export async function POST(request: NextRequest) {
  try {
    const { userId, deviceInfo } = await request.json();

    if (!userId || !deviceInfo) {
      return NextResponse.json(
        { success: false, error: 'User ID and device info are required' },
        { status: 400 }
      );
    }

    // Get the business and its device trust settings
    const { data: businessData, error: businessError } = await supabase
      .from('businesses')
      .select('id, device_trust_enabled, device_trust_settings')
      .eq('owner_id', userId)
      .single();

    if (businessError || !businessData) {
      return NextResponse.json(
        { success: false, error: 'Business not found' },
        { status: 404 }
      );
    }

    // Check if device trust is enabled
    if (!businessData.device_trust_enabled) {
      return NextResponse.json(
        { success: false, error: 'Device trust is disabled for this business' },
        { status: 403 }
      );
    }

    const trustSettings = businessData.device_trust_settings || {};
    const trustDurationDays = trustSettings.trust_duration_days || 30;
    const maxTrustedDevices = trustSettings.max_trusted_devices || 10;

    // Check if we've reached the maximum number of trusted devices
    const { count: deviceCount, error: countError } = await supabase
      .from('trusted_devices')
      .select('*', { count: 'exact', head: true })
      .eq('business_id', businessData.id)
      .eq('is_active', true)
      .gte('trust_expires_at', new Date().toISOString());

    if (countError) {
      console.error('Device count error:', countError);
      return NextResponse.json(
        { success: false, error: 'Failed to check device limit' },
        { status: 500 }
      );
    }

    if (deviceCount && deviceCount >= maxTrustedDevices) {
      return NextResponse.json(
        { success: false, error: `Maximum of ${maxTrustedDevices} trusted devices allowed` },
        { status: 429 }
      );
    }

    // Calculate expiration date
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + trustDurationDays);

    // Get client IP for logging
    const clientIP = request.headers.get('x-forwarded-for') || 
                    request.headers.get('x-real-ip') || 
                    'unknown';

    // Prepare device info with additional metadata
    const deviceInfoWithMeta = {
      ...deviceInfo,
      ip: clientIP,
      timestamp: new Date().toISOString(),
      userAgent: request.headers.get('user-agent') || 'unknown'
    };

    // Insert or update trusted device
    const { data: trustedDevice, error: insertError } = await supabase
      .from('trusted_devices')
      .upsert({
        business_id: businessData.id,
        owner_id: userId,
        device_fingerprint: deviceInfo.fingerprint,
        device_name: deviceInfo.name,
        device_info: deviceInfoWithMeta,
        trust_expires_at: expiresAt.toISOString(),
        last_used_at: new Date().toISOString(),
        is_active: true
      }, {
        onConflict: 'business_id,device_fingerprint'
      })
      .select()
      .single();

    if (insertError) {
      console.error('Device trust insert error:', insertError);
      return NextResponse.json(
        { success: false, error: 'Failed to trust device' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Device trusted for ${trustDurationDays} days`,
      device: {
        id: trustedDevice.id,
        name: trustedDevice.device_name,
        expiresAt: trustedDevice.trust_expires_at,
        trustDuration: trustDurationDays
      }
    });

  } catch (error) {
    console.error('Device trust error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}