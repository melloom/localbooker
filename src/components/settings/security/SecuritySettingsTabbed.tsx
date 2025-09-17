import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import {
  ShieldCheckIcon,
  LockClosedIcon,
  KeyIcon,
  UserGroupIcon,
  DevicePhoneMobileIcon,
  ExclamationTriangleIcon,
  DocumentTextIcon,
  BellIcon
} from '@heroicons/react/24/outline';
import SecurityOverview from './SecurityOverview';
import AuthenticationSettings from './AuthenticationSettings';
import PasswordManagement from './PasswordManagement';
import AccessControl from './AccessControl';
import DeviceManagement from './DeviceManagement';
import SecurityActions from './SecurityActions';

interface SecuritySettingsTabbedProps {
  settings: any;
  updateSetting: (section: string, key: string, value: any) => void;
  changeActiveSection: (section: string) => void;
}

export default function SecuritySettingsTabbed({
  settings,
  updateSetting,
  changeActiveSection
}: SecuritySettingsTabbedProps) {
  const { user, session, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [currentIP, setCurrentIP] = useState<string | null>(null);
  const [ipTestResult, setIpTestResult] = useState<string | null>(null);

  // Security score calculation
  function calculateSecurityScore(security: any): number {
    let score = 0;
    
    // Authentication & Verification (30 points)
    if (user?.email_confirmed_at) score += 15;
    if (security.two_factor_auth) score += 15;
    
    // Access Control (25 points)
    if (security.ip_whitelist && security.ip_whitelist.length > 0) score += 15;
    if (security.session_timeout && security.session_timeout <= 30) score += 10;
    
    // Password Security (20 points)
    if (security.password_expiry && security.password_expiry <= 90) score += 10;
    if (security.login_attempts && security.login_attempts <= 5) score += 10;
    
    // Monitoring & Logging (15 points)
    if (security.audit_logging) score += 10;
    if (security.real_time_monitoring) score += 5;
    
    // Security Alerts (10 points)
    if (security.alerts && Object.values(security.alerts).some(Boolean)) score += 10;
    
    return Math.min(score, 100);
  }

  const getSecurityLevel = (score: number) => {
    if (score >= 80) return { level: 'Excellent', color: 'text-green-600', bgColor: 'bg-green-100' };
    if (score >= 60) return { level: 'Good', color: 'text-blue-600', bgColor: 'bg-blue-100' };
    if (score >= 40) return { level: 'Fair', color: 'text-yellow-600', bgColor: 'bg-yellow-100' };
    return { level: 'Poor', color: 'text-red-600', bgColor: 'bg-red-100' };
  };

  const securityScore = calculateSecurityScore(settings.security);
  const securityLevel = getSecurityLevel(securityScore);

  // Test current IP against whitelist
  const testCurrentIP = async () => {
    try {
      const response = await fetch('/api/security/check-ip', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ip_whitelist: settings.security.ip_whitelist || []
        })
      });

      const data = await response.json();
      
      if (data.success) {
        setCurrentIP(data.current_ip);
        setIpTestResult(data.access_allowed ? 'allowed' : 'blocked');
      }
    } catch (error) {
      console.error('Failed to test IP:', error);
      setIpTestResult('error');
    }
  };

  // Get current IP address with multiple fallback methods
  const fetchCurrentIP = async () => {
    try {
      // Try our API endpoint first
      const response = await fetch('/api/security/check-ip');
      const data = await response.json();
      
      if (data.success && data.current_ip && data.current_ip !== '127.0.0.1') {
        setCurrentIP(data.current_ip);
        return;
      }
    } catch (error) {
      console.error('Failed to fetch current IP from API:', error);
    }

    // Fallback: Try external IP service
    try {
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      if (data.ip) {
        setCurrentIP(data.ip);
        return;
      }
    } catch (error) {
      console.error('Failed to fetch IP from ipify:', error);
    }

    // Final fallback: Try another IP service
    try {
      const response = await fetch('https://api64.ipify.org?format=json');
      const data = await response.json();
      if (data.ip) {
        setCurrentIP(data.ip);
        return;
      }
    } catch (error) {
      console.error('Failed to fetch IP from ipify64:', error);
    }

    // If all else fails, show error state
    setCurrentIP('Unable to detect');
  };

  // Handle sign out from all devices
  const handleSignOutAllDevices = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  // Fetch current IP on component mount
  React.useEffect(() => {
    fetchCurrentIP();
  }, []);

  // Define security tabs
  const securityTabs = [
    { id: 'overview', name: 'Security Overview', icon: ShieldCheckIcon, description: 'Security score and status overview' },
    { id: 'authentication', name: 'Authentication', icon: LockClosedIcon, description: 'Login security and access controls' },
    { id: 'password', name: 'Password Management', icon: KeyIcon, description: 'Change password and security settings' },
    { id: 'access-control', name: 'Access Control', icon: UserGroupIcon, description: 'IP restrictions and access management' },
    { id: 'devices', name: 'Device Management', icon: DevicePhoneMobileIcon, description: 'Active sessions and devices' },
    { id: 'monitoring', name: 'Monitoring & Logs', icon: DocumentTextIcon, description: 'Activity tracking and audit logs' },
    { id: 'alerts', name: 'Security Alerts', icon: BellIcon, description: 'Security notifications and alerts' },
    { id: 'actions', name: 'Security Actions', icon: ExclamationTriangleIcon, description: 'Quick security actions' }
  ];

  // Render tab content
  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <SecurityOverview
            settings={settings}
            user={user}
            session={session}
            currentIP={currentIP}
            securityScore={securityScore}
            securityLevel={securityLevel}
            fetchCurrentIP={fetchCurrentIP}
            onNavigateToSection={setActiveTab}
          />
        );
      
      case 'authentication':
        return (
          <AuthenticationSettings
            settings={settings}
            user={user}
            updateSetting={updateSetting}
          />
        );
      
      case 'password':
        return (
          <PasswordManagement
            settings={settings}
          />
        );
      
      case 'access-control':
        return (
          <AccessControl
            settings={settings}
            currentIP={currentIP}
            ipTestResult={ipTestResult}
            updateSetting={updateSetting}
            testCurrentIP={testCurrentIP}
          />
        );
      
      case 'devices':
        return (
          <DeviceManagement
            settings={settings}
            updateSetting={updateSetting}
          />
        );
      
      case 'monitoring':
        return (
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-2 bg-indigo-100 rounded-lg">
                <DocumentTextIcon className="h-5 w-5 text-indigo-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Monitoring & Logging</h3>
                <p className="text-sm text-gray-600">Track account activity and security events</p>
              </div>
            </div>
            
            <div className="space-y-6">
              {/* Monitoring Status Overview */}
              <div className="mb-6 p-4 bg-indigo-50 border border-indigo-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-indigo-100 rounded-lg">
                      <DocumentTextIcon className="h-5 w-5 text-indigo-600" />
                    </div>
                    <div>
                      <h4 className="font-medium text-indigo-900">System Monitoring Status</h4>
                      <p className="text-sm text-indigo-700">
                        {settings.security.audit_logging
                          ? 'Active monitoring - All account activities are being logged'
                          : 'Inactive - Account activities are not being logged'
                        }
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <div className={`w-3 h-3 rounded-full mr-2 ${settings.security.audit_logging ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    <span className={`text-xs font-medium ${settings.security.audit_logging ? 'text-green-600' : 'text-red-600'}`}>
                      {settings.security.audit_logging ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Core Logging Controls */}
              <div className="space-y-4">
                <h4 className="text-sm font-medium text-gray-700 flex items-center">
                  <DocumentTextIcon className="h-4 w-4 mr-2 text-indigo-500" />
                  Core Logging Settings
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center justify-between p-4 bg-indigo-50 border border-indigo-200 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-indigo-100 rounded-lg">
                        <DocumentTextIcon className="h-5 w-5 text-indigo-600" />
                      </div>
                      <div>
                        <h5 className="font-medium text-indigo-900">Audit Logging</h5>
                        <p className="text-xs text-indigo-700">Log all security events and account activities</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.security.audit_logging}
                        onChange={(e) => updateSetting('security', 'audit_logging', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-purple-50 border border-purple-200 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <DocumentTextIcon className="h-5 w-5 text-purple-600" />
                      </div>
                      <div>
                        <h5 className="font-medium text-purple-900">Real-time Monitoring</h5>
                        <p className="text-xs text-purple-700">Monitor activities as they happen</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.security.real_time_monitoring || false}
                        onChange={(e) => updateSetting('security', 'real_time_monitoring', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                    </label>
                  </div>
                </div>
              </div>

              {/* Log Management */}
              <div className="space-y-4">
                <h4 className="text-sm font-medium text-gray-700 flex items-center">
                  <DocumentTextIcon className="h-4 w-4 mr-2 text-gray-500" />
                  Log Management
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="p-2 bg-gray-100 rounded-lg">
                        <DocumentTextIcon className="h-4 w-4 text-gray-600" />
                      </div>
                      <div>
                        <h5 className="font-medium text-gray-900">Log Retention</h5>
                        <p className="text-xs text-gray-600">How long to keep activity logs</p>
                      </div>
                    </div>
                    <select
                      value={settings.security.log_retention_days || 30}
                      onChange={(e) => updateSetting('security', 'log_retention_days', parseInt(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-gray-500 text-gray-900"
                    >
                      <option value={7}>7 days</option>
                      <option value={30}>30 days</option>
                      <option value={90}>90 days</option>
                      <option value={365}>1 year</option>
                      <option value={-1}>Forever</option>
                    </select>
                  </div>
                  
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="p-2 bg-gray-100 rounded-lg">
                        <DocumentTextIcon className="h-4 w-4 text-gray-600" />
                      </div>
                      <div>
                        <h5 className="font-medium text-gray-900">Log Level</h5>
                        <p className="text-xs text-gray-600">Detail level for logging</p>
                      </div>
                    </div>
                    <select
                      value={settings.security.log_level || 'info'}
                      onChange={(e) => updateSetting('security', 'log_level', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-gray-500 text-gray-900"
                    >
                      <option value="error">Error only</option>
                      <option value="warn">Warning & Error</option>
                      <option value="info">Info, Warning & Error</option>
                      <option value="debug">All activities (Debug)</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      
      case 'alerts':
        return (
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-2 bg-red-100 rounded-lg">
                <BellIcon className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Security Alerts</h3>
                <p className="text-sm text-gray-600">Configure notifications for security events</p>
              </div>
            </div>
            
            <div className="space-y-6">
              {/* Alert Status Overview */}
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-red-100 rounded-lg">
                      <BellIcon className="h-5 w-5 text-red-600" />
                    </div>
                    <div>
                      <h4 className="font-medium text-red-900">Alert System Status</h4>
                      <p className="text-sm text-red-700">
                        {Object.values(settings.security.alerts || {}).some(Boolean) 
                          ? 'Security alerts are active and monitoring your account'
                          : 'No security alerts are currently configured'
                        }
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <div className={`w-3 h-3 rounded-full mr-2 ${Object.values(settings.security.alerts || {}).some(Boolean) ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    <span className={`text-xs font-medium ${Object.values(settings.security.alerts || {}).some(Boolean) ? 'text-green-600' : 'text-red-600'}`}>
                      {Object.values(settings.security.alerts || {}).some(Boolean) ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Critical Security Alerts */}
              <div className="space-y-4">
                <h4 className="text-sm font-medium text-gray-700 flex items-center">
                  <ExclamationTriangleIcon className="h-4 w-4 mr-2 text-red-500" />
                  Critical Security Events
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="flex items-center justify-between p-4 bg-red-50 border border-red-200 rounded-lg cursor-pointer hover:bg-red-100 transition-colors">
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={settings.security.alerts?.failed_login || false}
                        onChange={(e) => updateSetting('security', 'alerts', { ...settings.security.alerts, failed_login: e.target.checked })}
                        className="h-4 w-4 text-red-600 focus:ring-red-500 border-red-300 rounded"
                      />
                      <div>
                        <span className="text-sm font-medium text-red-900">Failed Login Attempts</span>
                        <p className="text-xs text-red-700">Immediate notification for suspicious login failures</p>
                      </div>
                    </div>
                    <div className="text-xs text-red-600 bg-red-100 px-2 py-1 rounded-full">Critical</div>
                  </label>
                  
                  <label className="flex items-center justify-between p-4 bg-red-50 border border-red-200 rounded-lg cursor-pointer hover:bg-red-100 transition-colors">
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={settings.security.alerts?.new_device || false}
                        onChange={(e) => updateSetting('security', 'alerts', { ...settings.security.alerts, new_device: e.target.checked })}
                        className="h-4 w-4 text-red-600 focus:ring-red-500 border-red-300 rounded"
                      />
                      <div>
                        <span className="text-sm font-medium text-red-900">New Device Login</span>
                        <p className="text-xs text-red-700">Alert when account is accessed from unknown devices</p>
                      </div>
                    </div>
                    <div className="text-xs text-red-600 bg-red-100 px-2 py-1 rounded-full">Critical</div>
                  </label>
                </div>
              </div>

              {/* Account Security Alerts */}
              <div className="space-y-4">
                <h4 className="text-sm font-medium text-gray-700 flex items-center">
                  <ShieldCheckIcon className="h-4 w-4 mr-2 text-blue-500" />
                  Account Security Events
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="flex items-center justify-between p-4 bg-blue-50 border border-blue-200 rounded-lg cursor-pointer hover:bg-blue-100 transition-colors">
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={settings.security.alerts?.password_change || false}
                        onChange={(e) => updateSetting('security', 'alerts', { ...settings.security.alerts, password_change: e.target.checked })}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-blue-300 rounded"
                      />
                      <div>
                        <span className="text-sm font-medium text-blue-900">Password Changes</span>
                        <p className="text-xs text-blue-700">Notify when account password is modified</p>
                      </div>
                    </div>
                    <div className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded-full">Important</div>
                  </label>
                  
                  <label className="flex items-center justify-between p-4 bg-blue-50 border border-blue-200 rounded-lg cursor-pointer hover:bg-blue-100 transition-colors">
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={settings.security.alerts?.ip_change || false}
                        onChange={(e) => updateSetting('security', 'alerts', { ...settings.security.alerts, ip_change: e.target.checked })}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-blue-300 rounded"
                      />
                      <div>
                        <span className="text-sm font-medium text-blue-900">IP Address Changes</span>
                        <p className="text-xs text-blue-700">Alert for unusual IP address access patterns</p>
                      </div>
                    </div>
                    <div className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded-full">Important</div>
                  </label>
                </div>
              </div>

              {/* Notification Preferences */}
              <div className="space-y-4">
                <h4 className="text-sm font-medium text-gray-700 flex items-center">
                  <BellIcon className="h-4 w-4 mr-2 text-gray-500" />
                  Notification Preferences
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="flex items-center justify-between p-4 bg-gray-50 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={settings.security.alerts?.email_notifications || false}
                        onChange={(e) => updateSetting('security', 'alerts', { ...settings.security.alerts, email_notifications: e.target.checked })}
                        className="h-4 w-4 text-gray-600 focus:ring-gray-500 border-gray-300 rounded"
                      />
                      <div>
                        <span className="text-sm font-medium text-gray-900">Email Notifications</span>
                        <p className="text-xs text-gray-700">Receive security alerts via email</p>
                      </div>
                    </div>
                    <div className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded-full">Standard</div>
                  </label>
                  
                  <label className="flex items-center justify-between p-4 bg-gray-50 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={settings.security.alerts?.sms_notifications || false}
                        onChange={(e) => updateSetting('security', 'alerts', { ...settings.security.alerts, sms_notifications: e.target.checked })}
                        className="h-4 w-4 text-gray-600 focus:ring-gray-500 border-gray-300 rounded"
                      />
                      <div>
                        <span className="text-sm font-medium text-gray-900">SMS Notifications</span>
                        <p className="text-xs text-gray-700">Receive critical alerts via text message</p>
                      </div>
                    </div>
                    <div className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded-full">Standard</div>
                  </label>
                </div>
              </div>
            </div>
          </div>
        );
      
      case 'actions':
        return (
          <SecurityActions
            settings={settings}
            user={user}
            handleSignOutAllDevices={handleSignOutAllDevices}
          />
        );
      
      default:
        return (
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="text-center py-12">
              <ShieldCheckIcon className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Security Tab</h3>
              <p className="text-sm text-gray-600">Choose a security category from the tabs above to get started</p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <ShieldCheckIcon className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Security Settings</h3>
            <p className="text-sm text-gray-600">Manage your account security and access controls</p>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8 overflow-x-auto">
          {securityTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
                title={tab.description}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        {renderTabContent()}
      </div>
    </div>
  );
} 