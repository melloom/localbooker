import React from 'react';
import {
  LockClosedIcon,
  ClockIcon,
  KeyIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';
import TwoFactorAuth from './TwoFactorAuth';

interface AuthenticationSettingsProps {
  settings: any;
  user: any;
  updateSetting: (section: string, key: string, value: any) => void;
}

export default function AuthenticationSettings({
  settings,
  user,
  updateSetting
}: AuthenticationSettingsProps) {
  const formatDate = (dateString?: string | number): string => {
    if (!dateString) return 'Not available';
    
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'Invalid date';
      
      return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    } catch (error) {
      return 'Invalid date';
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-2 bg-purple-100 rounded-lg">
          <LockClosedIcon className="h-5 w-5 text-purple-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Authentication</h3>
          <p className="text-sm text-gray-600">Manage login security and access controls</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Current Authentication Status */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <CheckCircleIcon className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h4 className="font-medium text-blue-900">Authentication Status</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-blue-700">Email Verified:</span>
                  <span className={`font-medium ${user?.email_confirmed_at ? 'text-green-600' : 'text-red-600'}`}>
                    {user?.email_confirmed_at ? 'Yes' : 'No'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-700">Last Sign In:</span>
                  <span className="text-blue-900 font-medium">
                    {formatDate(user?.last_sign_in_at)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-700">Account Created:</span>
                  <span className="text-blue-900 font-medium">
                    {formatDate(user?.created_at)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-700">Provider:</span>
                  <span className="text-blue-900 font-medium capitalize">
                    {user?.app_metadata?.provider || 'Email'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Two-Factor Authentication */}
        <TwoFactorAuth settings={settings} updateSetting={updateSetting} />

        {/* Session Timeout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <div className="flex items-center space-x-2">
                <ClockIcon className="h-4 w-4 text-gray-500" />
                <span>Session Timeout</span>
              </div>
            </label>
            <div className="relative">
              <input
                type="number"
                min="5"
                max="480"
                value={settings.security.session_timeout}
                onChange={(e) => updateSetting('security', 'session_timeout', parseInt(e.target.value))}
                className="w-full px-3 py-2 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
              />
              <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-sm text-gray-500 font-medium">min</span>
            </div>
            <p className="mt-1 text-xs text-gray-500">Auto-logout after inactivity</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <div className="flex items-center space-x-2">
                <KeyIcon className="h-4 w-4 text-gray-500" />
                <span>Password Expiry</span>
              </div>
            </label>
            <div className="relative">
              <input
                type="number"
                min="30"
                max="365"
                value={settings.security.password_expiry}
                onChange={(e) => updateSetting('security', 'password_expiry', parseInt(e.target.value))}
                className="w-full px-3 py-2 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
              />
              <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-sm text-gray-500 font-medium">days</span>
            </div>
            <p className="mt-1 text-xs text-gray-500">Force password change</p>
          </div>
        </div>

        {/* Login Attempts */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <div className="flex items-center space-x-2">
              <ExclamationTriangleIcon className="h-4 w-4 text-gray-500" />
              <span>Maximum Login Attempts</span>
            </div>
          </label>
          <input
            type="number"
            min="3"
            max="10"
            value={settings.security.login_attempts}
            onChange={(e) => updateSetting('security', 'login_attempts', parseInt(e.target.value))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
          />
          <p className="mt-1 text-xs text-gray-500">Account lockout after failed attempts</p>
        </div>

        {/* Login Method Controls */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="font-medium text-gray-900 mb-4 flex items-center">
            <LockClosedIcon className="h-4 w-4 mr-2 text-gray-600" />
            Login Method Controls
          </h4>
          <div className="space-y-3">
            <label className="flex items-center justify-between">
              <div>
                <span className="text-sm font-medium text-gray-700">Email & Password</span>
                <p className="text-xs text-gray-500">Standard email and password authentication</p>
              </div>
              <div className="w-11 h-6 bg-green-200 rounded-full flex items-center">
                <div className="w-5 h-5 bg-green-600 rounded-full ml-0.5"></div>
              </div>
            </label>
            
            <div className="relative">
              <label className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-medium text-gray-700">Social Login</span>
                  <p className="text-xs text-gray-500">Google, GitHub, and other social providers</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    defaultChecked={false}
                    disabled
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 opacity-50"></div>
                </label>
              </label>
              {/* Coming Soon Overlay */}
              <div className="absolute inset-0 flex items-center justify-center bg-black/20 rounded-lg">
                <span className="text-xs font-medium text-white bg-blue-600 px-2 py-1 rounded shadow-sm">Coming Soon</span>
              </div>
            </div>

            <label className="flex items-center justify-between">
              <div>
                <span className="text-sm font-medium text-gray-700">Magic Link</span>
                <p className="text-xs text-gray-500">Passwordless login via email links</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.security.magic_link_enabled || false}
                  onChange={(e) => updateSetting('security', 'magic_link_enabled', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </label>
          </div>
        </div>

        {/* Security Preferences */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h4 className="font-medium text-yellow-900 mb-4 flex items-center">
            <ExclamationTriangleIcon className="h-4 w-4 mr-2 text-yellow-600" />
            Security Preferences
          </h4>
          <div className="space-y-3">
            <label className="flex items-center justify-between">
              <div>
                <span className="text-sm font-medium text-yellow-900">Force HTTPS</span>
                <p className="text-xs text-yellow-700">Require secure connections for all authentication</p>
              </div>
              <div className="w-11 h-6 bg-green-200 rounded-full flex items-center">
                <div className="w-5 h-5 bg-green-600 rounded-full ml-0.5"></div>
              </div>
            </label>
            
            <label className="flex items-center justify-between">
              <div>
                <span className="text-sm font-medium text-yellow-900">Remember Device</span>
                <p className="text-xs text-yellow-700">Remember trusted devices for 30 days</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.security?.device_trust_enabled !== false}
                  onChange={(e) => updateSetting('security', 'device_trust_enabled', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </label>

            <label className="flex items-center justify-between">
              <div>
                <span className="text-sm font-medium text-yellow-900">Login Notifications</span>
                <p className="text-xs text-yellow-700">Email alerts for new device logins</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.security?.login_notifications_enabled !== false}
                  onChange={(e) => updateSetting('security', 'login_notifications_enabled', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
} 