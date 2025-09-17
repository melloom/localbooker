import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const businessId = searchParams.get('businessId');

    if (!businessId) {
      return NextResponse.json(
        { success: false, error: 'Business ID is required' },
        { status: 400 }
      );
    }

    // Get business notification settings
    const { data: businessData, error: businessError } = await supabase
      .from('businesses')
      .select('id, login_notifications_enabled, login_notification_settings')
      .eq('id', businessId)
      .single();

    if (businessError || !businessData) {
      return NextResponse.json(
        { success: false, error: 'Business not found' },
        { status: 404 }
      );
    }

    const settings = businessData.login_notification_settings || {};
    const defaultSettings = {
      newDeviceAlerts: true,
      failedLoginAlerts: true,
      suspiciousActivityAlerts: true,
      trustedDeviceAlerts: false,
      untrustedDeviceAlerts: true,
      emailTemplates: {
        newDevice: 'default',
        failedLogin: 'default',
        suspiciousActivity: 'default'
      },
      alertThresholds: {
        failedLoginAttempts: 3,
        suspiciousIpChanges: 2
      }
    };

    return NextResponse.json({
      success: true,
      settings: {
        enabled: businessData.login_notifications_enabled !== false,
        ...defaultSettings,
        ...settings
      }
    });

  } catch (error) {
    console.error('Login notification settings error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { businessId, settings } = await request.json();

    if (!businessId || !settings) {
      return NextResponse.json(
        { success: false, error: 'Business ID and settings are required' },
        { status: 400 }
      );
    }

    // Update business notification settings
    const { error: updateError } = await supabase
      .from('businesses')
      .update({
        login_notifications_enabled: settings.enabled,
        login_notification_settings: {
          newDeviceAlerts: settings.newDeviceAlerts,
          failedLoginAlerts: settings.failedLoginAlerts,
          suspiciousActivityAlerts: settings.suspiciousActivityAlerts,
          trustedDeviceAlerts: settings.trustedDeviceAlerts,
          untrustedDeviceAlerts: settings.untrustedDeviceAlerts,
          emailTemplates: settings.emailTemplates,
          alertThresholds: settings.alertThresholds
        }
      })
      .eq('id', businessId);

    if (updateError) {
      console.error('Settings update error:', updateError);
      return NextResponse.json(
        { success: false, error: 'Failed to update notification settings' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Login notification settings updated successfully'
    });

  } catch (error) {
    console.error('Login notification settings update error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
} 