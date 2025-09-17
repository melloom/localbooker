import React, { useState } from 'react';
import {
  UserGroupIcon,
  LockClosedIcon,
  PlusIcon,
  XCircleIcon,
  ShieldCheckIcon
} from '@heroicons/react/24/outline';

interface AccessControlProps {
  settings: any;
  currentIP: string | null;
  ipTestResult: string | null;
  isLoadingIP?: boolean;
  updateSetting: (section: string, key: string, value: any) => void;
  testCurrentIP: () => void;
}

export default function AccessControl({
  settings,
  currentIP,
  ipTestResult,
  isLoadingIP = false,
  updateSetting,
  testCurrentIP
}: AccessControlProps) {
  const [ipAddress, setIpAddress] = useState('');

  // IP address validation function
  const isValidIP = (ip: string) => {
    const ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
    const ipv6Regex = /^(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/;
    const cidrRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\/([0-9]|[1-2][0-9]|3[0-2])$/;
    
    return ipv4Regex.test(ip) || ipv6Regex.test(ip) || cidrRegex.test(ip);
  };

  // Get current user's IP address
  const getCurrentIP = async () => {
    try {
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      return data.ip;
    } catch (error) {
      console.error('Failed to get current IP:', error);
      return null;
    }
  };

  const addIpAddress = async () => {
    if (!ipAddress) return;
    
    // Validate IP address format
    if (!isValidIP(ipAddress)) {
      alert('Please enter a valid IP address (e.g., 192.168.1.1 or 192.168.1.0/24)');
      return;
    }
    
    // Check if IP already exists
    if (settings.security.ip_whitelist.includes(ipAddress)) {
      alert('This IP address is already in the whitelist');
      return;
    }
    
    const newWhitelist = [...(settings.security.ip_whitelist || []), ipAddress];
    updateSetting('security', 'ip_whitelist', newWhitelist);
    setIpAddress('');
  };

  const addCurrentIP = async () => {
    const currentIP = await getCurrentIP();
    if (currentIP) {
      if (settings.security.ip_whitelist.includes(currentIP)) {
        alert('Your current IP address is already in the whitelist');
        return;
      }
      const newWhitelist = [...(settings.security.ip_whitelist || []), currentIP];
      updateSetting('security', 'ip_whitelist', newWhitelist);
    } else {
      alert('Unable to detect your current IP address');
    }
  };

  const removeIpAddress = (ip: string) => {
    const newWhitelist = settings.security.ip_whitelist.filter((addr: string) => addr !== ip);
    updateSetting('security', 'ip_whitelist', newWhitelist);
  };

  const clearAllIPs = () => {
    if (confirm('Are you sure you want to remove all IP restrictions? This will allow access from any location.')) {
      updateSetting('security', 'ip_whitelist', []);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-2 bg-green-100 rounded-lg">
          <UserGroupIcon className="h-5 w-5 text-green-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Access Control</h3>
          <p className="text-sm text-gray-600">Restrict access to specific IP addresses</p>
        </div>
      </div>

      {/* IP Whitelist Status */}
      <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <ShieldCheckIcon className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <h4 className="font-medium text-blue-900">IP Restriction Status</h4>
            <p className="text-sm text-blue-700">
              {settings.security.ip_whitelist && settings.security.ip_whitelist.length > 0 
                ? `Access restricted to ${settings.security.ip_whitelist.length} IP address${settings.security.ip_whitelist.length > 1 ? 'es' : ''}`
                : 'Access allowed from any location (no restrictions)'
              }
            </p>
            <div className="flex items-center justify-between mt-2">
              <div className="flex items-center">
                <div className={`w-3 h-3 rounded-full mr-2 ${settings.security.ip_whitelist && settings.security.ip_whitelist.length > 0 ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                <span className="text-xs text-blue-600 font-medium">
                  {settings.security.ip_whitelist && settings.security.ip_whitelist.length > 0 ? 'Protected' : 'Open Access'}
                </span>
              </div>
              {isLoadingIP ? (
                <span className="text-xs text-gray-600">
                  <span className="animate-pulse">Detecting IP...</span>
                </span>
              ) : currentIP ? (
                <span className="text-xs text-gray-600">
                  Your IP: <code className="bg-gray-100 px-1 rounded">{currentIP}</code>
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {/* Add IP Address Section */}
        <div className="space-y-4">
          <h4 className="text-sm font-medium text-gray-700 flex items-center">
            <PlusIcon className="h-4 w-4 mr-2 text-gray-500" />
            Add IP Address
          </h4>
          
          <div className="flex space-x-3">
            <input
              type="text"
              value={ipAddress}
              onChange={(e) => setIpAddress(e.target.value)}
              placeholder="Enter IP address (e.g., 192.168.1.1 or 192.168.1.0/24)"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
              onKeyPress={(e) => e.key === 'Enter' && addIpAddress()}
            />
            <button
              onClick={addIpAddress}
              disabled={!ipAddress}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Add IP
            </button>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={addCurrentIP}
              className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded-full hover:bg-blue-200 transition-colors"
            >
              + Add My Current IP
            </button>
            <button
              onClick={testCurrentIP}
              className="px-3 py-1 text-xs bg-purple-100 text-purple-700 rounded-full hover:bg-purple-200 transition-colors"
            >
              🧪 Test My Access
            </button>
            <button
              onClick={() => setIpAddress('192.168.1.0/24')}
              className="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
            >
              + Local Network (192.168.1.0/24)
            </button>
            <button
              onClick={() => setIpAddress('10.0.0.0/8')}
              className="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
            >
              + Private Network (10.0.0.0/8)
            </button>
          </div>

          {/* IP Test Result */}
          {ipTestResult && currentIP && (
            <div className={`p-3 rounded-lg border ${
              ipTestResult === 'allowed' ? 'bg-green-50 border-green-200' :
              ipTestResult === 'blocked' ? 'bg-red-50 border-red-200' :
              'bg-yellow-50 border-yellow-200'
            }`}>
              <div className="flex items-center space-x-2">
                {ipTestResult === 'allowed' && <ShieldCheckIcon className="h-4 w-4 text-green-600" />}
                {ipTestResult === 'blocked' && <XCircleIcon className="h-4 w-4 text-red-600" />}
                {ipTestResult === 'error' && <XCircleIcon className="h-4 w-4 text-yellow-600" />}
                <div>
                  <p className={`text-sm font-medium ${
                    ipTestResult === 'allowed' ? 'text-green-800' :
                    ipTestResult === 'blocked' ? 'text-red-800' :
                    'text-yellow-800'
                  }`}>
                    {ipTestResult === 'allowed' && '✅ Access Allowed'}
                    {ipTestResult === 'blocked' && '🚫 Access Would Be Blocked'}
                    {ipTestResult === 'error' && '⚠️ Test Failed'}
                  </p>
                  <p className={`text-xs ${
                    ipTestResult === 'allowed' ? 'text-green-700' :
                    ipTestResult === 'blocked' ? 'text-red-700' :
                    'text-yellow-700'
                  }`}>
                    {ipTestResult === 'allowed' && `Your IP ${currentIP} is in the whitelist`}
                    {ipTestResult === 'blocked' && `Your IP ${currentIP} is NOT in the whitelist`}
                    {ipTestResult === 'error' && 'Unable to test IP restrictions'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Help Text */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <p className="text-xs text-yellow-800">
              <strong>⚠️ Important:</strong> Adding IP restrictions will block access from all other locations. 
              Make sure to add your current IP address before enabling restrictions.
            </p>
            <div className="mt-2 text-xs text-yellow-700">
              <p><strong>Supported formats:</strong></p>
              <ul className="list-disc list-inside mt-1 space-y-1">
                <li>Single IP: <code>192.168.1.100</code></li>
                <li>IP Range: <code>192.168.1.0/24</code></li>
                <li>IPv6: <code>2001:0db8:85a3:0000:0000:8a2e:0370:7334</code></li>
              </ul>
            </div>
          </div>
        </div>

        {/* Current IP Addresses */}
        {settings.security.ip_whitelist && settings.security.ip_whitelist.length > 0 ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium text-gray-700 flex items-center">
                <LockClosedIcon className="h-4 w-4 mr-2 text-gray-500" />
                Allowed IP Addresses ({settings.security.ip_whitelist.length})
              </h4>
              <button
                onClick={clearAllIPs}
                className="text-xs text-red-600 hover:text-red-800 underline"
              >
                Clear All
              </button>
            </div>
            
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {settings.security.ip_whitelist.map((ip: string, index: number) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm font-mono text-gray-700">{ip}</span>
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                      {ip.includes('/') ? 'Network Range' : 'Single IP'}
                    </span>
                  </div>
                  <button
                    onClick={() => removeIpAddress(ip)}
                    className="text-red-600 hover:text-red-800 transition-colors p-1 hover:bg-red-50 rounded"
                    title="Remove IP address"
                  >
                    <XCircleIcon className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
            <UserGroupIcon className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <p className="text-sm font-medium">No IP Restrictions Active</p>
            <p className="text-xs mt-1">Access is allowed from any location</p>
            <p className="text-xs mt-2 text-blue-600">Add IP addresses above to restrict access</p>
          </div>
        )}
      </div>
    </div>
  );
} 