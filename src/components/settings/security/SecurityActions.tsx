import React from 'react';
import {
  ExclamationTriangleIcon,
  KeyIcon,
  ShieldCheckIcon,
  XCircleIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';

interface SecurityActionsProps {
  settings: any;
  user: any;
  handleSignOutAllDevices: () => void;
}

export default function SecurityActions({
  settings,
  user,
  handleSignOutAllDevices
}: SecurityActionsProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-2 bg-red-100 rounded-lg">
          <ExclamationTriangleIcon className="h-5 w-5 text-red-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Security Actions</h3>
          <p className="text-sm text-gray-600">Important security actions for your account</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button className="flex items-center justify-between p-4 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <KeyIcon className="h-4 w-4 text-blue-600" />
            </div>
            <div className="text-left">
              <p className="text-sm font-medium text-gray-900">Reset Password</p>
              <p className="text-xs text-gray-600">Send password reset email</p>
            </div>
          </div>
          <span className="text-blue-600 text-sm">→</span>
        </button>

        <button className="flex items-center justify-between p-4 border border-yellow-200 rounded-lg hover:bg-yellow-50 transition-colors">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <ShieldCheckIcon className="h-4 w-4 text-yellow-600" />
            </div>
            <div className="text-left">
              <p className="text-sm font-medium text-gray-900">Verify Email</p>
              <p className="text-xs text-gray-600">Confirm your email address</p>
            </div>
          </div>
          <span className="text-yellow-600 text-sm">→</span>
        </button>

        <button 
          onClick={handleSignOutAllDevices}
          className="flex items-center justify-between p-4 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
        >
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-red-100 rounded-lg">
              <XCircleIcon className="h-4 w-4 text-red-600" />
            </div>
            <div className="text-left">
              <p className="text-sm font-medium text-gray-900">Sign Out All</p>
              <p className="text-xs text-gray-600">Log out from all devices</p>
            </div>
          </div>
          <span className="text-red-600 text-sm">→</span>
        </button>

        <button className="flex items-center justify-between p-4 border border-green-200 rounded-lg hover:bg-green-50 transition-colors">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <DocumentTextIcon className="h-4 w-4 text-green-600" />
            </div>
            <div className="text-left">
              <p className="text-sm font-medium text-gray-900">Download Data</p>
              <p className="text-xs text-gray-600">Export your account data</p>
            </div>
          </div>
          <span className="text-green-600 text-sm">→</span>
        </button>
      </div>
    </div>
  );
} 