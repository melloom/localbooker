import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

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

    // Get the business for this user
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

    // Get all trusted devices for this business
    const { data: trustedDevices, error: devicesError } = await supabase
      .from('trusted_devices')
      .select('*')
      .eq('business_id', businessData.id)
      .eq('is_active', true)
      .order('last_used_at', { ascending: false });

    if (devicesError) {
      console.error('Trusted devices fetch error:', devicesError);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch trusted devices' },
        { status: 500 }
      );
    }

    // Format the devices for response
    const formattedDevices = trustedDevices.map(device => {
      const deviceInfo = device.device_info || {};
      const isExpired = new Date(device.trust_expires_at) < new Date();
      
      return {
        id: device.id,
        name: device.device_name,
        fingerprint: device.device_fingerprint,
        browser: deviceInfo.browser || 'Unknown',
        os: deviceInfo.os || 'Unknown',
        ip: deviceInfo.ip || 'Unknown',
        lastUsed: device.last_used_at,
        expiresAt: device.trust_expires_at,
        isExpired,
        isActive: device.is_active && !isExpired,
        createdAt: device.created_at
      };
    });

    // Get device trust settings
    const trustSettings = businessData.device_trust_settings || {};

    return NextResponse.json({
      success: true,
      devices: formattedDevices,
      settings: {
        enabled: businessData.device_trust_enabled,
        trustDurationDays: trustSettings.trust_duration_days || 30,
        maxTrustedDevices: trustSettings.max_trusted_devices || 10,
        requireVerification: trustSettings.require_verification !== false
      },
      stats: {
        total: formattedDevices.length,
        active: formattedDevices.filter(d => d.isActive).length,
        expired: formattedDevices.filter(d => d.isExpired).length
      }
    });

  } catch (error) {
    console.error('Trusted devices list error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { deviceId, userId } = await request.json();

    if (!deviceId || !userId) {
      return NextResponse.json(
        { success: false, error: 'Device ID and User ID are required' },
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

    // Remove the trusted device
    const { error: deleteError } = await supabase
      .from('trusted_devices')
      .update({ is_active: false })
      .eq('id', deviceId)
      .eq('business_id', businessData.id);

    if (deleteError) {
      console.error('Device delete error:', deleteError);
      return NextResponse.json(
        { success: false, error: 'Failed to remove trusted device' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Trusted device removed successfully'
    });

  } catch (error) {
    console.error('Device delete error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}