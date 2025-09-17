import { NextRequest, NextResponse } from 'next/server';
import { getClientIP } from '@/lib/middleware/ipRestriction';

/**
 * Activity Logs API
 * GET /api/security/activity-logs - Get activity logs
 * POST /api/security/activity-logs - Create activity log entry
 */

export interface ActivityLog {
  id: string;
  user_id: string;
  action: string;
  details: string;
  event_type: 'login' | 'logout' | 'password_change' | 'settings_change' | 'api_call' | 'security_event' | 'data_access' | 'account_action';
  ip_address: string;
  user_agent?: string;
  timestamp: string;
  metadata?: any;
  session_id?: string;
  success: boolean;
  risk_level: 'low' | 'medium' | 'high' | 'critical';
}

// Mock database for demonstration
let activityLogs: ActivityLog[] = [
  {
    id: 'log_001',
    user_id: 'test_user',
    action: 'login',
    details: 'User successfully logged in',
    event_type: 'login',
    ip_address: '192.168.1.100',
    user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 minutes ago
    success: true,
    risk_level: 'low'
  },
  {
    id: 'log_002',
    user_id: 'test_user',
    action: 'settings_change',
    details: 'Updated security settings - enabled 2FA',
    event_type: 'settings_change',
    ip_address: '192.168.1.100',
    user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
    success: true,
    risk_level: 'medium'
  },
  {
    id: 'log_003',
    user_id: 'test_user',
    action: 'password_change',
    details: 'Password changed successfully',
    event_type: 'password_change',
    ip_address: '192.168.1.100',
    user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
    success: true,
    risk_level: 'high'
  }
];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('user_id');
    const eventType = searchParams.get('event_type');
    const limit = parseInt(searchParams.get('limit') || '50');
    const stats = searchParams.get('stats') === 'true';
    const format = searchParams.get('format');
    
    let filteredLogs = activityLogs;
    
    if (userId) {
      filteredLogs = filteredLogs.filter(log => log.user_id === userId);
    }
    
    if (eventType) {
      filteredLogs = filteredLogs.filter(log => log.event_type === eventType);
    }
    
    // Sort by timestamp (newest first)
    filteredLogs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    
    // Return statistics if requested
    if (stats) {
      const now = new Date();
      const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      
      const last24h = filteredLogs.filter(log => new Date(log.timestamp) > oneDayAgo);
      
      const statistics = {
        login_count: last24h.filter(log => log.event_type === 'login').length,
        settings_changes: filteredLogs.filter(log => log.event_type === 'settings_change').length,
        api_calls: last24h.filter(log => log.event_type === 'api_call').length,
        security_events: filteredLogs.filter(log => ['security_event', 'password_change'].includes(log.event_type)).length
      };
      
      return NextResponse.json({
        success: true,
        stats: statistics
      });
    }
    
    // Limit results for regular requests
    if (!format) {
      filteredLogs = filteredLogs.slice(0, limit);
    }
    
    return NextResponse.json({
      success: true,
      logs: filteredLogs,
      total: filteredLogs.length,
      has_more: activityLogs.length > limit
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to fetch activity logs' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { user_id, action, details, event_type, success = true, risk_level = 'low', metadata } = body;
    
    // Validate required fields
    if (!user_id || !action || !details || !event_type) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }
    
    // Get client information
    const ip_address = getClientIP(request);
    const user_agent = request.headers.get('user-agent');
    
    // Create new log entry
    const newLog: ActivityLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      user_id,
      action,
      details,
      event_type,
      ip_address,
      user_agent: user_agent || undefined,
      timestamp: new Date().toISOString(),
      success,
      risk_level,
      metadata
    };
    
    // Add to logs
    activityLogs.unshift(newLog);
    
    // Keep only last 10,000 logs
    if (activityLogs.length > 10000) {
      activityLogs = activityLogs.slice(0, 10000);
    }
    
    return NextResponse.json({
      success: true,
      log: newLog
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to create activity log' },
      { status: 500 }
    );
  }
}

/**
 * Helper function to create activity logs from other parts of the application
 */
export function createActivityLog(
  user_id: string,
  action: string,
  details: string,
  event_type: ActivityLog['event_type'],
  success: boolean = true,
  risk_level: ActivityLog['risk_level'] = 'low',
  metadata?: any
): ActivityLog {
  const log: ActivityLog = {
    id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    user_id,
    action,
    details,
    event_type,
    ip_address: '127.0.0.1', // Would be populated by middleware in real implementation
    timestamp: new Date().toISOString(),
    success,
    risk_level,
    metadata
  };
  
  // Add to logs
  activityLogs.unshift(log);
  
  // Keep only last 10,000 logs
  if (activityLogs.length > 10000) {
    activityLogs = activityLogs.slice(0, 10000);
  }
  
  return log;
}

/**
 * Get activity statistics for a user
 */
export function getActivityStatistics(user_id?: string, timeframe: '1h' | '24h' | '7d' | '30d' = '24h') {
  let filteredLogs = activityLogs;
  
  if (user_id) {
    filteredLogs = filteredLogs.filter(log => log.user_id === user_id);
  }
  
  // Calculate timeframe
  const now = new Date();
  let cutoffTime: Date;
  
  switch (timeframe) {
    case '1h':
      cutoffTime = new Date(now.getTime() - 60 * 60 * 1000);
      break;
    case '24h':
      cutoffTime = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      break;
    case '7d':
      cutoffTime = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      break;
    case '30d':
      cutoffTime = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      break;
  }
  
  const timeframeLogs = filteredLogs.filter(log => new Date(log.timestamp) > cutoffTime);
  
  return {
    total_activities: timeframeLogs.length,
    successful_activities: timeframeLogs.filter(log => log.success).length,
    failed_activities: timeframeLogs.filter(log => !log.success).length,
    high_risk_activities: timeframeLogs.filter(log => ['high', 'critical'].includes(log.risk_level)).length,
    by_event_type: {
      login: timeframeLogs.filter(log => log.event_type === 'login').length,
      logout: timeframeLogs.filter(log => log.event_type === 'logout').length,
      password_change: timeframeLogs.filter(log => log.event_type === 'password_change').length,
      settings_change: timeframeLogs.filter(log => log.event_type === 'settings_change').length,
      api_call: timeframeLogs.filter(log => log.event_type === 'api_call').length,
      security_event: timeframeLogs.filter(log => log.event_type === 'security_event').length
    }
  };
}