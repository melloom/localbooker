/**
 * Activity Logger Middleware
 * Automatically logs user activities and security events
 */

import { NextRequest } from 'next/server';
import { getClientIP } from './ipRestriction';

export interface LoggingConfig {
  enabled: boolean;
  log_level: 'error' | 'warn' | 'info' | 'debug';
  track_logins: boolean;
  track_password_changes: boolean;
  track_settings_changes: boolean;
  track_api_usage: boolean;
  real_time_monitoring: boolean;
  log_retention_days: number;
}

/**
 * Log an activity to the database/API
 */
export async function logActivity(
  user_id: string,
  action: string,
  details: string,
  event_type: 'login' | 'logout' | 'password_change' | 'settings_change' | 'api_call' | 'security_event' | 'data_access' | 'account_action',
  request?: NextRequest,
  success: boolean = true,
  risk_level: 'low' | 'medium' | 'high' | 'critical' = 'low',
  metadata?: any
) {
  try {
    const ip_address = request ? getClientIP(request) : '127.0.0.1';
    const user_agent = request?.headers.get('user-agent');

    // In a real implementation, this would send to your logging service
    const logEntry = {
      user_id,
      action,
      details,
      event_type,
      ip_address,
      user_agent,
      success,
      risk_level,
      metadata,
      timestamp: new Date().toISOString()
    };

    // Send to activity logs API
    await fetch('/api/security/activity-logs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(logEntry)
    });

    console.log('Activity logged:', logEntry);
  } catch (error) {
    console.error('Failed to log activity:', error);
  }
}

/**
 * Pre-built logging functions for common activities
 */
export const ActivityLogger = {
  // Authentication events
  async logLogin(user_id: string, request: NextRequest, success: boolean = true) {
    await logActivity(
      user_id,
      'login',
      success ? 'User successfully logged in' : 'Login attempt failed',
      'login',
      request,
      success,
      success ? 'low' : 'medium'
    );
  },

  async logLogout(user_id: string, request: NextRequest) {
    await logActivity(
      user_id,
      'logout',
      'User logged out',
      'logout',
      request,
      true,
      'low'
    );
  },

  async logPasswordChange(user_id: string, request: NextRequest, success: boolean = true) {
    await logActivity(
      user_id,
      'password_change',
      success ? 'Password changed successfully' : 'Password change failed',
      'password_change',
      request,
      success,
      'high'
    );
  },

  // Settings events
  async logSettingsChange(user_id: string, setting_type: string, old_value: any, new_value: any, request: NextRequest) {
    await logActivity(
      user_id,
      'settings_change',
      `${setting_type} changed from "${old_value}" to "${new_value}"`,
      'settings_change',
      request,
      true,
      'medium',
      { setting_type, old_value, new_value }
    );
  },

  async logSecuritySettingsChange(user_id: string, setting: string, enabled: boolean, request: NextRequest) {
    await logActivity(
      user_id,
      'security_settings_change',
      `Security setting "${setting}" ${enabled ? 'enabled' : 'disabled'}`,
      'settings_change',
      request,
      true,
      'high',
      { security_setting: setting, enabled }
    );
  },

  // API events
  async logApiCall(user_id: string, endpoint: string, method: string, request: NextRequest, success: boolean = true) {
    await logActivity(
      user_id,
      'api_call',
      `${method} ${endpoint}`,
      'api_call',
      request,
      success,
      'low',
      { endpoint, method }
    );
  },

  // Security events
  async logSecurityEvent(user_id: string, event_type: string, details: string, request: NextRequest, risk_level: 'low' | 'medium' | 'high' | 'critical' = 'medium') {
    await logActivity(
      user_id,
      'security_event',
      details,
      'security_event',
      request,
      true,
      risk_level,
      { event_type }
    );
  },

  async logSuspiciousActivity(user_id: string, activity_type: string, details: string, request: NextRequest) {
    await logActivity(
      user_id,
      'suspicious_activity',
      `Suspicious activity detected: ${activity_type} - ${details}`,
      'security_event',
      request,
      true,
      'critical',
      { activity_type, suspicious: true }
    );
  },

  // Data access events
  async logDataAccess(user_id: string, resource: string, action: string, request: NextRequest) {
    await logActivity(
      user_id,
      'data_access',
      `${action} access to ${resource}`,
      'data_access',
      request,
      true,
      'low',
      { resource, action }
    );
  }
};

/**
 * Middleware wrapper to automatically log API requests
 */
export function withActivityLogging(
  handler: (request: NextRequest) => Promise<Response>,
  config: LoggingConfig,
  user_id?: string
) {
  return async (request: NextRequest): Promise<Response> => {
    const start_time = Date.now();
    let success = true;
    let error_message = '';

    try {
      const response = await handler(request);
      success = response.status < 400;
      
      // Log API call if enabled
      if (config.track_api_usage && user_id) {
        const endpoint = new URL(request.url).pathname;
        await ActivityLogger.logApiCall(user_id, endpoint, request.method, request, success);
      }

      return response;
    } catch (error: any) {
      success = false;
      error_message = error.message;
      
      // Log failed API call
      if (config.track_api_usage && user_id) {
        const endpoint = new URL(request.url).pathname;
        await ActivityLogger.logApiCall(user_id, endpoint, request.method, request, false);
      }
      
      throw error;
    } finally {
      const duration = Date.now() - start_time;
      
      // Log performance if debug level
      if (config.log_level === 'debug' && user_id) {
        await logActivity(
          user_id,
          'api_performance',
          `Request took ${duration}ms`,
          'api_call',
          request,
          success,
          'low',
          { duration, success, error_message }
        );
      }
    }
  };
}

/**
 * Example usage in API routes:
 * 
 * // pages/api/auth/login.ts
 * import { withActivityLogging, ActivityLogger } from '@/lib/middleware/activityLogger';
 * 
 * async function loginHandler(request: NextRequest) {
 *   const { email, password } = await request.json();
 *   
 *   try {
 *     const user = await authenticateUser(email, password);
 *     await ActivityLogger.logLogin(user.id, request, true);
 *     return NextResponse.json({ success: true, user });
 *   } catch (error) {
 *     await ActivityLogger.logLogin(email, request, false);
 *     return NextResponse.json({ success: false, error: 'Invalid credentials' }, { status: 401 });
 *   }
 * }
 * 
 * export const POST = withActivityLogging(loginHandler, {
 *   enabled: true,
 *   log_level: 'info',
 *   track_logins: true,
 *   track_api_usage: true
 * });
 */