import React from 'react';
import {
  ShieldCheckIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

interface SecurityOverviewProps {
  settings: any;
  user: any;
  session: any;
  currentIP: string | null;
  securityScore: number;
  securityLevel: { level: string; color: string; bgColor: string };
  fetchCurrentIP: () => void;
  onNavigateToSection?: (section: string) => void;
}

export default function SecurityOverview({
  settings,
  user,
  session,
  currentIP,
  securityScore,
  securityLevel,
  fetchCurrentIP,
  onNavigateToSection
}: SecurityOverviewProps) {
  return (
    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <ShieldCheckIcon className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Security Overview</h3>
            <p className="text-sm text-gray-600">Your account security status and recommendations</p>
          </div>
        </div>
        <div className={`px-4 py-2 rounded-full ${securityLevel.bgColor}`}>
          <span className={`text-sm font-medium ${securityLevel.color}`}>
            {securityLevel.level}
          </span>
        </div>
      </div>
      
      {/* Security Score Display */}
      <div className="space-y-4 mb-6">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">Security Score</span>
          <span className="text-3xl font-bold text-gray-900">{securityScore}/100</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-4">
          <div 
            className="bg-gradient-to-r from-blue-500 to-indigo-600 h-4 rounded-full transition-all duration-500"
            style={{ width: `${securityScore}%` }}
          ></div>
        </div>
        <div className="text-center">
          <p className="text-sm text-gray-600">
            {securityScore >= 80 ? 'Excellent security posture! Keep up the good work.' :
             securityScore >= 60 ? 'Good security, but there\'s room for improvement.' :
             securityScore >= 40 ? 'Fair security level. Consider implementing additional measures.' :
             'Security needs attention. Please review and implement security recommendations.'}
          </p>
        </div>
      </div>

      {/* Security Status Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Authentication Status */}
        <div className="bg-white rounded-lg p-4 border border-blue-200">
          <div className="flex items-center space-x-3 mb-2">
            <div className={`w-3 h-3 rounded-full ${user?.email_confirmed_at ? 'bg-green-500' : 'bg-red-500'}`}></div>
            <span className="text-sm font-medium text-gray-700">Authentication</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">
            {user?.email_confirmed_at ? 'Verified' : 'Unverified'}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {user?.email_confirmed_at ? 'Email confirmed' : 'Email not confirmed'}
          </div>
        </div>

        {/* 2FA Status */}
        <div className="bg-white rounded-lg p-4 border border-blue-200">
          <div className="flex items-center space-x-3 mb-2">
            <div className={`w-3 h-3 rounded-full ${settings.security?.two_factor_auth ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
            <span className="text-sm font-medium text-gray-700">Two-Factor Auth</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">
            {settings.security?.two_factor_auth ? 'Enabled' : 'Disabled'}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {settings.security?.two_factor_auth ? 'Extra protection active' : 'Consider enabling'}
          </div>
        </div>

        {/* IP Restrictions */}
        <div className="bg-white rounded-lg p-4 border border-blue-200">
          <div className="flex items-center space-x-3 mb-2">
            <div className={`w-3 h-3 rounded-full ${settings.security?.ip_whitelist && settings.security.ip_whitelist.length > 0 ? 'bg-green-500' : 'bg-blue-500'}`}></div>
            <span className="text-sm font-medium text-gray-700">IP Restrictions</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">
            {settings.security?.ip_whitelist && settings.security.ip_whitelist.length > 0 ? 'Active' : 'Open'}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {settings.security?.ip_whitelist && settings.security.ip_whitelist.length > 0 
              ? `${settings.security.ip_whitelist.length} IPs allowed` 
              : 'Access from anywhere'}
          </div>
        </div>

        {/* Monitoring Status */}
        <div className="bg-white rounded-lg p-4 border border-blue-200">
          <div className="flex items-center space-x-3 mb-2">
            <div className={`w-3 h-3 rounded-full ${settings.security?.audit_logging ? 'bg-green-500' : 'bg-red-500'}`}></div>
            <span className="text-sm font-medium text-gray-700">Monitoring</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">
            {settings.security?.audit_logging ? 'Active' : 'Inactive'}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {settings.security?.audit_logging ? 'Logging enabled' : 'No activity logs'}
          </div>
        </div>
      </div>

      {/* Security Insights */}
      <div className="bg-white rounded-lg p-4 border border-blue-200 mb-6">
        <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
          <ExclamationTriangleIcon className="h-4 w-4 mr-2 text-blue-500" />
          Security Insights
        </h4>
        <div className="space-y-2">
          {securityScore < 80 && (
            <div className="flex items-start space-x-2 text-sm">
              <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
              <span className="text-gray-700">
                {!user?.email_confirmed_at && 'Verify your email address to improve security'}
                {!settings.security.two_factor_auth && 'Enable two-factor authentication for enhanced protection'}
                {!settings.security.audit_logging && 'Enable audit logging to monitor account activities'}
                {(!settings.security.ip_whitelist || settings.security.ip_whitelist.length === 0) && 'Consider restricting access to specific IP addresses'}
              </span>
            </div>
          )}
          {securityScore >= 80 && (
            <div className="flex items-start space-x-2 text-sm">
              <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
              <span className="text-gray-700">Your account has excellent security measures in place!</span>
            </div>
          )}
        </div>
      </div>

      {/* Quick Security Actions */}
      <div className="bg-white rounded-lg p-4 border border-blue-200 mb-6">
        <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
          <CheckCircleIcon className="h-4 w-4 mr-2 text-blue-500" />
          Quick Security Actions
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {!user?.email_confirmed_at && (
            <button 
              onClick={() => onNavigateToSection?.('authentication')}
              className="text-left p-3 bg-yellow-50 border border-yellow-200 rounded-lg hover:bg-yellow-100 transition-all duration-200 cursor-pointer group relative overflow-hidden"
            >
              <div className="text-sm font-medium text-yellow-900 group-hover:text-yellow-800">Verify Email</div>
              <div className="text-xs text-yellow-700 group-hover:text-yellow-600">Confirm your email address</div>
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                <svg className="h-4 w-4 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </button>
          )}
          {!settings.security.two_factor_auth && (
            <button 
              onClick={() => onNavigateToSection?.('authentication')}
              className="text-left p-3 bg-orange-50 border border-orange-200 rounded-lg hover:bg-orange-100 transition-all duration-200 cursor-pointer group relative overflow-hidden"
            >
              <div className="text-sm font-medium text-orange-900 group-hover:text-orange-800">Enable 2FA</div>
              <div className="text-xs text-orange-700 group-hover:text-orange-600">Add two-factor authentication</div>
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                <svg className="h-4 w-4 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </button>
          )}
          {!settings.security.audit_logging && (
            <button 
              onClick={() => onNavigateToSection?.('monitoring')}
              className="text-left p-3 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-all duration-200 cursor-pointer group relative overflow-hidden"
            >
              <div className="text-sm font-medium text-red-900 group-hover:text-red-800">Enable Logging</div>
              <div className="text-xs text-red-700 group-hover:text-red-600">Start monitoring activities</div>
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                <svg className="h-4 w-4 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </button>
          )}
          {(!settings.security.ip_whitelist || settings.security.ip_whitelist.length === 0) && (
            <button 
              onClick={() => onNavigateToSection?.('access-control')}
              className="text-left p-3 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-all duration-200 cursor-pointer group relative overflow-hidden"
            >
              <div className="text-sm font-medium text-blue-900 group-hover:text-blue-800">Restrict IPs</div>
              <div className="text-xs text-blue-700 group-hover:text-blue-600">Limit access locations</div>
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                <svg className="h-4 w-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </button>
          )}
          {(user?.email_confirmed_at && settings.security.two_factor_auth && settings.security.audit_logging) && (
            <div className="col-span-2 text-center p-3 bg-green-50 border border-green-200 rounded-lg">
              <div className="text-sm font-medium text-green-900">All Security Measures Active!</div>
              <div className="text-xs text-green-700">Your account is well protected</div>
            </div>
          )}
          
          {/* Always Available Actions */}
          <button 
            onClick={() => onNavigateToSection?.('password')}
            className="text-left p-3 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 transition-all duration-200 cursor-pointer group relative overflow-hidden"
          >
            <div className="text-sm font-medium text-purple-900 group-hover:text-purple-800">Change Password</div>
            <div className="text-xs text-purple-700 group-hover:text-purple-600">Update your account password</div>
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
              <svg className="h-4 w-4 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </button>
          
          <button 
            onClick={() => onNavigateToSection?.('devices')}
            className="text-left p-3 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 transition-all duration-200 cursor-pointer group relative overflow-hidden"
          >
            <div className="text-sm font-medium text-indigo-900 group-hover:text-indigo-800">Manage Devices</div>
            <div className="text-xs text-indigo-700 group-hover:text-indigo-600">View active sessions</div>
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
              <svg className="h-4 w-4 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </button>
        </div>
      </div>

      {/* Security Timeline */}
      <div className="bg-white rounded-lg p-4 border border-blue-200">
        <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
          <ClockIcon className="h-4 w-4 mr-2 text-blue-500" />
          Recent Security Activity
        </h4>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Last login:</span>
            <span className="text-gray-900 font-medium">
              {user?.last_sign_in_at ? new Date(user.last_sign_in_at).toLocaleString() : 'Never'}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Account created:</span>
            <span className="text-gray-900 font-medium">
              {user?.created_at ? new Date(user.created_at).toLocaleString() : 'Unknown'}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Session active:</span>
            <span className="text-gray-900 font-medium">
              {session ? 'Yes' : 'No'}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Current IP:</span>
            <div className="flex items-center space-x-2">
              <span className="text-gray-900 font-medium font-mono">
                {currentIP || 'Detecting...'}
              </span>
              <button
                onClick={fetchCurrentIP}
                className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                title="Refresh IP address"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 