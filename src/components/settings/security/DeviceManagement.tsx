import React from 'react';
import {
  DevicePhoneMobileIcon,
  ClockIcon,
  UserGroupIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '@/contexts/AuthContext';
import TrustedDevicesManager from './TrustedDevicesManager';

interface DeviceManagementProps {
  settings: any;
  updateSetting: (section: string, key: string, value: any) => void;
}

export default function DeviceManagement({ settings, updateSetting }: DeviceManagementProps) {
  const { user, session, signOut } = useAuth();

  // Helper function to get device information
  const getDeviceInfo = (): string => {
    if (typeof window === 'undefined') return 'Server';
    
    const userAgent = navigator.userAgent;
    let deviceInfo = '';
    
    // Detect OS
    if (/iPhone|iPad|iPod/.test(userAgent)) {
      deviceInfo = 'iOS Device';
    } else if (/Android/.test(userAgent)) {
      deviceInfo = 'Android Device';
    } else if (/Windows/.test(userAgent)) {
      deviceInfo = 'Windows Device';
    } else if (/Mac/.test(userAgent)) {
      deviceInfo = 'Mac Device';
    } else if (/Linux/.test(userAgent)) {
      deviceInfo = 'Linux Device';
    } else {
      deviceInfo = 'Unknown Device';
    }
    
    // Add browser information
    if (/Chrome/.test(userAgent)) {
      deviceInfo += ' • Chrome';
    } else if (/Firefox/.test(userAgent)) {
      deviceInfo += ' • Firefox';
    } else if (/Safari/.test(userAgent)) {
      deviceInfo += ' • Safari';
    } else if (/Edge/.test(userAgent)) {
      deviceInfo += ' • Edge';
    }
    
    return deviceInfo;
  };

  // Helper function to format dates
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

  // Handle sign out from all devices
  const handleSignOutAllDevices = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-2 bg-orange-100 rounded-lg">
          <DevicePhoneMobileIcon className="h-5 w-5 text-orange-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Device Management</h3>
          <p className="text-sm text-gray-600">Manage active sessions and devices</p>
        </div>
      </div>

      <div className="space-y-4">
        {/* Current Device */}
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <div>
                <p className="text-sm font-medium text-gray-900">Current Device</p>
                <p className="text-xs text-gray-600">
                  {getDeviceInfo()}
                </p>
                <p className="text-xs text-gray-500">
                  Session started: {formatDate(user?.created_at)}
                </p>
              </div>
            </div>
            <span className="text-xs text-green-600 font-medium">Active Now</span>
          </div>
        </div>

        {/* Session Information */}
        <div className="bg-blue-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <ClockIcon className="h-4 w-4 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-blue-900">Session Details</p>
                <p className="text-xs text-blue-700">
                  Session active: {session ? 'Yes' : 'No'}
                </p>
                <p className="text-xs text-blue-700">
                  User authenticated: {user ? 'Yes' : 'No'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Account Information */}
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gray-100 rounded-lg">
                <UserGroupIcon className="h-4 w-4 text-gray-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Account Information</p>
                <p className="text-xs text-gray-600">
                  Email: {user?.email || 'Not available'}
                </p>
                <p className="text-xs text-gray-600">
                  User ID: {user?.id ? `${user.id.substring(0, 8)}...` : 'Not available'}
                </p>
              </div>
            </div>
          </div>
        </div>

        <button 
          onClick={handleSignOutAllDevices}
          className="w-full text-center py-2 px-4 text-sm text-red-600 hover:text-red-800 border border-red-200 hover:border-red-300 rounded-lg transition-colors"
        >
          Sign Out All Devices
        </button>
      </div>

      {/* Trusted Devices Manager */}
      <TrustedDevicesManager 
        settings={settings}
        updateSetting={updateSetting}
      />
    </div>
  );
} 