import { NextRequest, NextResponse } from 'next/server';

/**
 * Security Alerts API
 * GET /api/security/alerts - Get alert history
 * POST /api/security/alerts - Send a security alert
 * PUT /api/security/alerts - Update alert preferences
 */

export interface SecurityAlert {
  id: string;
  type: 'failed_login' | 'new_device' | 'password_change' | 'ip_change' | 'suspicious_activity' | 'account_lockout' | 'test';
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical' | 'info';
  timestamp: string;
  user_id: string;
  ip_address?: string;
  device_info?: string;
  resolved: boolean;
  metadata?: any;
}

export interface AlertPreferences {
  failed_login: boolean;
  new_device: boolean;
  password_change: boolean;
  ip_change: boolean;
  suspicious_activity: boolean;
  account_lockout: boolean;
  email_notifications: boolean;
  sms_notifications: boolean;
}

// Mock database for demonstration
let alertHistory: SecurityAlert[] = [];
let alertPreferences: AlertPreferences = {
  failed_login: true,
  new_device: true,
  password_change: true,
  ip_change: false,
  suspicious_activity: false,
  account_lockout: true,
  email_notifications: true,
  sms_notifications: false
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('user_id');
    const type = searchParams.get('type');
    const limit = parseInt(searchParams.get('limit') || '50');
    
    let filteredAlerts = alertHistory;
    
    if (userId) {
      filteredAlerts = filteredAlerts.filter(alert => alert.user_id === userId);
    }
    
    if (type) {
      filteredAlerts = filteredAlerts.filter(alert => alert.type === type);
    }
    
    // Sort by timestamp (newest first)
    filteredAlerts.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    
    // Limit results
    filteredAlerts = filteredAlerts.slice(0, limit);
    
    return NextResponse.json({
      success: true,
      alerts: filteredAlerts,
      total: filteredAlerts.length,
      preferences: alertPreferences
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to fetch alerts' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, message, severity, user_id, ip_address, device_info, metadata } = body;
    
    // Validate required fields
    if (!type || !message || !severity || !user_id) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }
    
    // Create new alert
    const newAlert: SecurityAlert = {
      id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      message,
      severity,
      timestamp: new Date().toISOString(),
      user_id,
      ip_address,
      device_info,
      resolved: false,
      metadata
    };
    
    // Add to history
    alertHistory.unshift(newAlert);
    
    // Keep only last 1000 alerts
    if (alertHistory.length > 1000) {
      alertHistory = alertHistory.slice(0, 1000);
    }
    
    // Check if we should send notifications based on preferences
    const shouldNotify = alertPreferences[type as keyof AlertPreferences];
    
    if (shouldNotify) {
      // In a real implementation, this would send to email/SMS services
      console.log('Sending notification for alert:', {
        type: newAlert.type,
        message: newAlert.message,
        severity: newAlert.severity,
        user_id: newAlert.user_id,
        email_enabled: alertPreferences.email_notifications,
        sms_enabled: alertPreferences.sms_notifications
      });
    }
    
    return NextResponse.json({
      success: true,
      alert: newAlert,
      notification_sent: shouldNotify
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to create alert' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { preferences } = body;
    
    if (!preferences) {
      return NextResponse.json(
        { success: false, error: 'Missing preferences' },
        { status: 400 }
      );
    }
    
    // Update preferences
    alertPreferences = { ...alertPreferences, ...preferences };
    
    return NextResponse.json({
      success: true,
      preferences: alertPreferences
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to update preferences' },
      { status: 500 }
    );
  }
}

/**
 * Helper function to create security alerts from other parts of the application
 */
export function createSecurityAlert(
  type: SecurityAlert['type'],
  message: string,
  severity: SecurityAlert['severity'],
  user_id: string,
  ip_address?: string,
  device_info?: string,
  metadata?: any
): SecurityAlert {
  const alert: SecurityAlert = {
    id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    type,
    message,
    severity,
    timestamp: new Date().toISOString(),
    user_id,
    ip_address,
    device_info,
    resolved: false,
    metadata
  };
  
  // Add to history
  alertHistory.unshift(alert);
  
  // Keep only last 1000 alerts
  if (alertHistory.length > 1000) {
    alertHistory = alertHistory.slice(0, 1000);
  }
  
  return alert;
}

/**
 * Get alert statistics
 */
export function getAlertStatistics(user_id?: string) {
  let filteredAlerts = alertHistory;
  
  if (user_id) {
    filteredAlerts = filteredAlerts.filter(alert => alert.user_id === user_id);
  }
  
  const total = filteredAlerts.length;
  const resolved = filteredAlerts.filter(alert => alert.resolved).length;
  const pending = total - resolved;
  const critical = filteredAlerts.filter(alert => alert.severity === 'critical').length;
  
  return {
    total_alerts: total,
    resolved_alerts: resolved,
    pending_alerts: pending,
    critical_alerts: critical
  };
} 