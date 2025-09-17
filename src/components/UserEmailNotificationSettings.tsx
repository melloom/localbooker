'use client';

import React, { useState, useEffect } from 'react';

interface UserEmailNotificationSettingsProps {
  userId?: string;
  onEmailChange?: (email: string) => void;
  onSettingsChange?: (settings: any) => void;
  className?: string;
}

export default function UserEmailNotificationSettings({ 
  userId, 
  onEmailChange, 
  onSettingsChange,
  className = '' 
}: UserEmailNotificationSettingsProps) {
  const [email, setEmail] = useState('');
  const [emailEnabled, setEmailEnabled] = useState(false);
  const [emailValid, setEmailValid] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  // Load user's current email and settings
  useEffect(() => {
    loadUserSettings();
  }, [userId]);

  const loadUserSettings = async () => {
    try {
      // This would typically fetch from your database
      // For now, we'll use localStorage or default values
      const savedEmail = localStorage.getItem('user_notification_email') || '';
      const savedEnabled = localStorage.getItem('user_email_enabled') === 'true';
      
      setEmail(savedEmail);
      setEmailEnabled(savedEnabled);
      setEmailValid(validateEmail(savedEmail));
    } catch (error) {
      console.error('Failed to load user settings:', error);
    }
  };

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleEmailChange = (newEmail: string) => {
    setEmail(newEmail);
    setEmailValid(validateEmail(newEmail));
    
    // Save to localStorage
    localStorage.setItem('user_notification_email', newEmail);
    
    // Notify parent component
    onEmailChange?.(newEmail);
  };

  const handleEmailToggle = (enabled: boolean) => {
    setEmailEnabled(enabled);
    
    // Save to localStorage
    localStorage.setItem('user_email_enabled', enabled.toString());
    
    // Notify parent component
    onSettingsChange?.({
      email: {
        enabled: enabled,
        address: email,
        valid: emailValid
      }
    });
  };

  const handleTestEmail = async () => {
    if (!email || !emailValid) {
      setTestResult({
        success: false,
        message: 'Please enter a valid email address first'
      });
      return;
    }

    setIsLoading(true);
    setTestResult(null);

    try {
      const response = await fetch('/api/notifications/test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email,
          notificationType: 'generic_test',
          businessName: 'Your Business'
        })
      });

      const result = await response.json();
      setTestResult(result);
    } catch (error) {
      setTestResult({
        success: false,
        message: 'Failed to send test email'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveSettings = async () => {
    if (!emailValid && emailEnabled) {
      setTestResult({
        success: false,
        message: 'Please enter a valid email address'
      });
      return;
    }

    try {
      // This would typically save to your database
      // For now, we'll just save to localStorage
      localStorage.setItem('user_notification_email', email);
      localStorage.setItem('user_email_enabled', emailEnabled.toString());
      
      setTestResult({
        success: true,
        message: 'Email notification settings saved successfully!'
      });
    } catch (error) {
      setTestResult({
        success: false,
        message: 'Failed to save settings'
      });
    }
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Email Notification Toggle */}
      <div className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg">
        <div className="flex items-center">
          <span className="text-2xl mr-3">📧</span>
          <div>
            <h3 className="font-medium text-gray-900">Email Notifications</h3>
            <p className="text-sm text-gray-600">Receive notifications via email</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <div className={`w-3 h-3 rounded-full transition-colors ${
            emailEnabled && emailValid ? 'bg-green-500' : 
            emailEnabled && !emailValid ? 'bg-yellow-500' : 'bg-gray-300'
          }`}></div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={emailEnabled}
              onChange={(e) => handleEmailToggle(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
          </label>
        </div>
      </div>

      {/* Email Input Section */}
      {emailEnabled && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h4 className="font-medium text-gray-900 mb-3">Email Address</h4>
          
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => handleEmailChange(e.target.value)}
                placeholder="Enter your email address"
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  email && !emailValid ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              {email && !emailValid && (
                <p className="text-sm text-red-600 mt-1">Please enter a valid email address</p>
              )}
            </div>

            {/* Test Email Button */}
            {email && emailValid && (
              <button
                onClick={handleTestEmail}
                disabled={isLoading}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {isLoading ? 'Sending...' : 'Send Test Email'}
              </button>
            )}

            {/* Save Settings Button */}
            <button
              onClick={handleSaveSettings}
              disabled={emailEnabled && !emailValid}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              Save Email Settings
            </button>
          </div>
        </div>
      )}

      {/* Test Results */}
      {testResult && (
        <div className={`p-4 rounded-lg ${
          testResult.success 
            ? 'bg-green-50 border border-green-200 text-green-800' 
            : 'bg-red-50 border border-red-200 text-red-800'
        }`}>
          <div className="flex items-center">
            {testResult.success ? (
              <svg className="w-5 h-5 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg className="w-5 h-5 text-red-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            )}
            <span className="font-medium">{testResult.message}</span>
          </div>
        </div>
      )}

      {/* Help Text */}
      <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
        <p className="font-medium mb-1">💡 How it works:</p>
        <ul className="space-y-1">
          <li>• Toggle email notifications on/off</li>
          <li>• Enter your email address to receive notifications</li>
          <li>• Test your email to make sure it works</li>
          <li>• Save your settings to apply changes</li>
          <li>• You'll receive booking confirmations, reminders, and updates</li>
        </ul>
      </div>
    </div>
  );
}