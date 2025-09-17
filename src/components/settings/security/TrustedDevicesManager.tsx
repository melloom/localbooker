import React, { useState, useEffect } from 'react';
import { 
  DevicePhoneMobileIcon, 
  TrashIcon, 
  ClockIcon, 
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '@/contexts/AuthContext';
import { generateDeviceFingerprint } from '@/lib/utils/deviceFingerprint';

interface TrustedDevice {
  id: string;
  name: string;
  fingerprint: string;
  browser: string;
  os: string;
  ip: string;
  lastUsed: string;
  expiresAt: string;
  isExpired: boolean;
  isActive: boolean;
  createdAt: string;
}

interface DeviceSettings {
  enabled: boolean;
  trustDurationDays: number;
  maxTrustedDevices: number;
  requireVerification: boolean;
}

interface TrustedDevicesData {
  devices: TrustedDevice[];
  settings: DeviceSettings;
  stats: {
    total: number;
    active: number;
    expired: number;
  };
}

interface TrustedDevicesManagerProps {
  settings: any;
  updateSetting: (section: string, key: string, value: any) => void;
}

export default function TrustedDevicesManager({ settings, updateSetting }: TrustedDevicesManagerProps) {
  const { user } = useAuth();
  const [trustedDevicesData, setTrustedDevicesData] = useState<TrustedDevicesData | null>(null);
  const [currentDeviceFingerprint, setCurrentDeviceFingerprint] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');
  const [isCurrentDeviceTrusted, setIsCurrentDeviceTrusted] = useState<boolean>(false);
  const [isAddingDevice, setIsAddingDevice] = useState(false);
  const [isRemovingDevice, setIsRemovingDevice] = useState(false);
  const [deviceToRemove, setDeviceToRemove] = useState<string | null>(null);

  useEffect(() => {
    if (user?.id) {
      loadTrustedDevices();
      setCurrentDeviceFingerprint(generateDeviceFingerprint().fingerprint);
    }
  }, [user?.id]);

  // Check if current device is already trusted
  useEffect(() => {
    if (trustedDevicesData && currentDeviceFingerprint) {
      const isTrusted = trustedDevicesData.devices.some(device => 
        device.fingerprint === currentDeviceFingerprint && device.isActive
      );
      setIsCurrentDeviceTrusted(isTrusted);
    }
  }, [trustedDevicesData, currentDeviceFingerprint]);

  const loadTrustedDevices = async () => {
    try {
      setIsLoading(true);
      setError('');

      const response = await fetch(`/api/security/trusted-devices/list?userId=${user?.id}`);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('API response error:', response.status, errorText);
        
        if (response.status === 500) {
          setError('Database error: The trusted_devices table may not exist. Please run the database setup script.');
        } else if (response.status === 404) {
          setError('Business not found. Please ensure your business profile is set up correctly.');
        } else {
          setError(`Server error (${response.status}): ${errorText}`);
        }
        return;
      }

      const data = await response.json();

      if (data.success) {
        setTrustedDevicesData(data);
      } else {
        setError(data.error || 'Failed to load trusted devices');
      }
    } catch (error) {
      console.error('Error loading trusted devices:', error);
      
      if (error instanceof TypeError && error.message.includes('fetch')) {
        setError('Network error: Unable to connect to the server. Please check your internet connection.');
      } else if (error instanceof Error) {
        setError(`Connection error: ${error.message}`);
      } else {
        setError('Failed to load trusted devices. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const removeDevice = async (deviceId: string) => {
    try {
      setError('');
      setSuccess('');

      const response = await fetch('/api/security/trusted-devices/list', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          deviceId,
          userId: user?.id
        })
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Device removed successfully');
        loadTrustedDevices(); // Refresh the list
      } else {
        setError(data.error || 'Failed to remove device');
      }
    } catch (error) {
      console.error('Error removing device:', error);
      setError('Failed to remove device');
    } finally {
      setDeviceToRemove(null); // Close confirmation dialog
    }
  };

  const confirmRemoveDevice = (deviceId: string) => {
    setDeviceToRemove(deviceId);
  };

  const cancelRemoveDevice = () => {
    setDeviceToRemove(null);
  };

  const removeAllExpiredDevices = async () => {
    try {
      setError('');
      setSuccess('');

      const expiredDevices = trustedDevicesData.devices.filter(device => device.isExpired);
      
      if (expiredDevices.length === 0) {
        setError('No expired devices to remove');
        return;
      }

      // Remove each expired device
      for (const device of expiredDevices) {
        await removeDevice(device.id);
      }

      setSuccess(`Removed ${expiredDevices.length} expired device(s)`);
      loadTrustedDevices(); // Refresh the list
    } catch (error) {
      console.error('Error removing expired devices:', error);
      setError('Failed to remove expired devices');
    }
  };

  const removeAllDevices = async () => {
    try {
      setError('');
      setSuccess('');

      const allDevices = trustedDevicesData.devices;
      
      if (allDevices.length === 0) {
        setError('No devices to remove');
        return;
      }

      // Remove each device
      for (const device of allDevices) {
        await removeDevice(device.id);
      }

      setSuccess(`Removed ${allDevices.length} device(s)`);
      loadTrustedDevices(); // Refresh the list
    } catch (error) {
      console.error('Error removing all devices:', error);
      setError('Failed to remove all devices');
    } finally {
      setDeviceToRemove(null); // Close confirmation dialog
    }
  };

  const addCurrentDevice = async () => {
    try {
      setIsAddingDevice(true);
      setError('');
      setSuccess('');

      // Generate device info for current device
      const deviceInfo = {
        fingerprint: currentDeviceFingerprint,
        name: `${navigator.userAgent.includes('Mobile') ? 'Mobile' : 'Desktop'} - ${navigator.platform}`,
        browser: navigator.userAgent.includes('Chrome') ? 'Chrome' : 
                navigator.userAgent.includes('Firefox') ? 'Firefox' : 
                navigator.userAgent.includes('Safari') ? 'Safari' : 'Unknown',
        os: navigator.platform,
        screen: `${screen.width}x${screen.height}`,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
      };

      const response = await fetch('/api/security/trusted-devices/trust', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user?.id,
          deviceInfo
        })
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Current device added as trusted successfully!');
        loadTrustedDevices(); // Refresh the list
      } else {
        setError(data.error || 'Failed to add current device as trusted');
      }
    } catch (error) {
      console.error('Error adding current device:', error);
      setError('Failed to add current device as trusted');
    } finally {
      setIsAddingDevice(false);
    }
  };

  const removeCurrentDeviceTrust = async () => {
    try {
      setIsRemovingDevice(true);
      setError('');
      setSuccess('');

      const response = await fetch('/api/security/trusted-devices/untrust', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user?.id,
          deviceFingerprint: currentDeviceFingerprint
        })
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Current device trust removed successfully!');
        loadTrustedDevices(); // Refresh the list
      } else {
        setError(data.error || 'Failed to remove current device trust');
      }
    } catch (error) {
      console.error('Error removing current device trust:', error);
      setError('Failed to remove current device trust');
    } finally {
      setIsRemovingDevice(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getDeviceIcon = (browser: string) => {
    if (browser.toLowerCase().includes('mobile') || browser.toLowerCase().includes('android') || browser.toLowerCase().includes('ios')) {
      return <DevicePhoneMobileIcon className="h-6 w-6" />;
    }
    return <DevicePhoneMobileIcon className="h-6 w-6" />;
  };

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        <p className="text-sm text-gray-600 mt-2">Loading trusted devices...</p>
      </div>
    );
  }

  if (!trustedDevicesData) {
    return (
      <div className="text-center py-8">
        <ExclamationTriangleIcon className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to Load Trusted Devices</h3>
        <p className="text-gray-600 mb-4 max-w-md mx-auto">
          {error || 'Unable to load your trusted devices. This might be due to missing database setup or a temporary connection issue.'}
        </p>
        
        <div className="space-y-3">
          <button
            onClick={loadTrustedDevices}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            🔄 Retry
          </button>
          
          {error && error.includes('Failed to fetch trusted devices') && (
            <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-left">
              <h4 className="font-medium text-yellow-800 mb-2">🔧 Database Setup Required</h4>
              <p className="text-sm text-yellow-700 mb-3">
                The trusted devices functionality requires database setup. You need to run the SQL migration script in your Supabase dashboard.
              </p>
              <div className="text-xs text-yellow-600 space-y-1">
                <p>1. Go to your Supabase Dashboard → SQL Editor</p>
                <p>2. Run the <code className="bg-yellow-100 px-1 rounded">fix-trusted-devices.sql</code> script</p>
                <p>3. Refresh this page and try again</p>
              </div>
            </div>
          )}
          
          <div className="text-xs text-gray-500 mt-4">
            <p>💡 <strong>Tip:</strong> If the issue persists, check your browser console for detailed error messages.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Statistics */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Trusted Devices</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center">
              <DevicePhoneMobileIcon className="h-8 w-8 text-blue-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-blue-900">Total Devices</p>
                <p className="text-2xl font-bold text-blue-600">{trustedDevicesData.stats.total}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center">
              <CheckCircleIcon className="h-8 w-8 text-green-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-green-900">Active</p>
                <p className="text-2xl font-bold text-green-600">{trustedDevicesData.stats.active}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="flex items-center">
              <ClockIcon className="h-8 w-8 text-orange-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-orange-900">Expired</p>
                <p className="text-2xl font-bold text-orange-600">{trustedDevicesData.stats.expired}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Settings Summary */}
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Settings</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Trust Duration:</span>
              <span className="ml-1 font-medium">{trustedDevicesData.settings.trustDurationDays} days</span>
            </div>
            <div>
              <span className="text-gray-600">Max Devices:</span>
              <span className="ml-1 font-medium">{trustedDevicesData.settings.maxTrustedDevices}</span>
            </div>
            <div>
              <span className="text-gray-600">Status:</span>
              <span className={`ml-1 font-medium ${trustedDevicesData.settings.enabled ? 'text-green-600' : 'text-red-600'}`}>
                {trustedDevicesData.settings.enabled ? 'Enabled' : 'Disabled'}
              </span>
            </div>
          </div>
        </div>

        {/* Add Current Device Button */}
        {trustedDevicesData.settings.enabled && (
          <div className={`border rounded-lg p-4 ${
            isCurrentDeviceTrusted 
              ? 'bg-green-50 border-green-200' 
              : 'bg-blue-50 border-blue-200'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <h4 className={`text-sm font-medium mb-1 ${
                  isCurrentDeviceTrusted ? 'text-green-900' : 'text-blue-900'
                }`}>
                  {isCurrentDeviceTrusted ? '✅ This Device is Trusted' : '🔒 Add This Device'}
                </h4>
                <p className={`text-xs ${
                  isCurrentDeviceTrusted ? 'text-green-700' : 'text-blue-700'
                }`}>
                  {isCurrentDeviceTrusted 
                    ? `Your current device is trusted and will skip 2FA verification until it expires`
                    : `Mark your current device as trusted to skip 2FA verification for ${trustedDevicesData.settings.trustDurationDays} days`
                  }
                </p>
              </div>
              
              {!isCurrentDeviceTrusted ? (
                <button
                  onClick={addCurrentDevice}
                  disabled={!currentDeviceFingerprint || isAddingDevice}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors text-sm font-medium flex items-center space-x-2"
                >
                  {isAddingDevice ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Adding...</span>
                    </>
                  ) : (
                    <>
                      <span>🔒</span>
                      <span>Add This Device</span>
                    </>
                  )}
                </button>
              ) : (
                <button
                  onClick={removeCurrentDeviceTrust}
                  disabled={isRemovingDevice}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors text-sm font-medium flex items-center space-x-2"
                >
                  {isRemovingDevice ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Removing...</span>
                    </>
                  ) : (
                    <>
                      <span>🚫</span>
                      <span>Remove Trust</span>
                    </>
                  )}
                </button>
              )}
            </div>
            
            {/* Current Device Info */}
            <div className={`mt-3 p-3 border rounded text-xs ${
              isCurrentDeviceTrusted 
                ? 'bg-white border-green-200 text-green-800' 
                : 'bg-white border-blue-200 text-blue-800'
            }`}>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="font-medium">Device:</span> {navigator.platform}
                </div>
                <div>
                  <span className="font-medium">Browser:</span> {navigator.userAgent.includes('Chrome') ? 'Chrome' : navigator.userAgent.includes('Firefox') ? 'Firefox' : navigator.userAgent.includes('Safari') ? 'Safari' : 'Unknown'}
                </div>
                <div>
                  <span className="font-medium">Screen:</span> {screen.width}x{screen.height}
                </div>
                <div>
                  <span className="font-medium">Fingerprint:</span> {currentDeviceFingerprint ? `${currentDeviceFingerprint.substring(0, 8)}...` : 'Generating...'}
                </div>
                {isCurrentDeviceTrusted && (
                  <div className="col-span-2">
                    <span className="font-medium">Status:</span> 
                    <span className="ml-1 text-green-600 font-medium">✅ Trusted</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Message Display */}
      {(error || success) && (
        <div className={`p-4 rounded-lg border ${
          error 
            ? 'bg-red-50 border-red-200 text-red-800' 
            : 'bg-green-50 border-green-200 text-green-800'
        }`}>
          <div className="flex items-center space-x-2">
            {error ? (
              <XCircleIcon className="h-5 w-5 text-red-600" />
            ) : (
              <CheckCircleIcon className="h-5 w-5 text-green-600" />
            )}
            <span className="text-sm font-medium">{error || success}</span>
          </div>
        </div>
      )}

      {/* Devices List */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-lg font-medium text-gray-900">Your Trusted Devices</h4>
              <p className="text-sm text-gray-600 mt-1">
                Devices that are trusted to skip 2FA verification
              </p>
            </div>
            
            <div className="flex space-x-2">
              {trustedDevicesData.devices.some(device => device.isExpired) && (
                <button
                  onClick={removeAllExpiredDevices}
                  className="px-3 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors text-sm font-medium flex items-center space-x-2"
                  title="Remove all expired devices"
                >
                  <span>🧹</span>
                  <span>Clean Expired</span>
                </button>
              )}
              
              {trustedDevicesData.devices.length > 0 && (
                <button
                  onClick={() => setDeviceToRemove('all')}
                  className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium flex items-center space-x-2"
                  title="Remove all trusted devices"
                >
                  <span>🗑️</span>
                  <span>Remove All</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {trustedDevicesData.devices.length === 0 ? (
          <div className="text-center py-12">
            <DevicePhoneMobileIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Trusted Devices</h3>
            <p className="text-gray-600 mb-4">
              You haven't trusted any devices yet. Enable "Remember Device" during 2FA setup to add devices.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {trustedDevicesData.devices.map((device) => (
              <div key={device.id} className="px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className={`p-2 rounded-full ${
                      device.isActive ? 'bg-blue-100' : 'bg-gray-100'
                    }`}>
                      {getDeviceIcon(device.browser)}
                    </div>
                    
                    <div>
                      <div className="flex items-center space-x-2">
                        <h5 className="text-sm font-medium text-gray-900">{device.name}</h5>
                        {device.fingerprint === currentDeviceFingerprint && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            Current Device
                          </span>
                        )}
                        {device.isExpired && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                            Expired
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-gray-600 space-y-1">
                        <p>{device.browser} • {device.os}</p>
                        <p>IP: {device.ip}</p>
                        <p>Last used: {formatDate(device.lastUsed)}</p>
                        <p>Expires: {formatDate(device.expiresAt)}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <div className={`flex items-center space-x-1 ${
                      device.isActive ? 'text-green-600' : 'text-gray-400'
                    }`}>
                      {device.isActive ? (
                        <CheckCircleIcon className="h-5 w-5" />
                      ) : (
                        <XCircleIcon className="h-5 w-5" />
                      )}
                      <span className="text-sm font-medium">
                        {device.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    
                    <button
                      onClick={() => confirmRemoveDevice(device.id)}
                      className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-red-200 hover:border-red-300"
                      title="Remove device trust"
                    >
                      <div className="flex items-center space-x-1">
                        <TrashIcon className="h-4 w-4" />
                        <span className="text-sm font-medium">Remove</span>
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Help Text */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="text-sm font-medium text-blue-900 mb-2">How Trusted Devices Work</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• When you enable "Remember Device" during 2FA setup, your device is trusted for 30 days</li>
          <li>• Trusted devices can skip 2FA verification for the trust period</li>
          <li>• You can have up to {trustedDevicesData.settings.maxTrustedDevices} trusted devices</li>
          <li>• Remove trust from any device at any time for security</li>
          <li>• Trust automatically expires after {trustedDevicesData.settings.trustDurationDays} days</li>
        </ul>
      </div>

      {/* Remove Device Confirmation Modal */}
      {deviceToRemove && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md mx-4">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-red-100 rounded-full">
                <TrashIcon className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="text-lg font-medium text-gray-900">
                {deviceToRemove === 'all' ? 'Remove All Trusted Devices' : 'Remove Trusted Device'}
              </h3>
            </div>
            
            <p className="text-gray-600 mb-6">
              {deviceToRemove === 'all' 
                ? 'Are you sure you want to remove trust from ALL devices? This will require 2FA verification on every device on the next login.'
                : 'Are you sure you want to remove trust from this device? It will need to go through 2FA verification again on the next login.'
              }
            </p>
            
            <div className="flex space-x-3">
              <button
                onClick={cancelRemoveDevice}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (deviceToRemove === 'all') {
                    removeAllDevices();
                  } else {
                    removeDevice(deviceToRemove);
                  }
                }}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                {deviceToRemove === 'all' ? 'Remove All' : 'Remove Trust'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}