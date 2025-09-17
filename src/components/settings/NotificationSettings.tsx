import React, { useState, useEffect } from 'react';

interface NotificationSettingsProps {
  settings: any;
  updateSetting: (section: string, key: string, value: any) => void;
  changeActiveSection: (section: 'general' | 'booking' | 'notifications' | 'billing' | 'page-customization' | 'integrations' | 'security' | 'services') => void;
}

export default function NotificationSettings({ settings, updateSetting, changeActiveSection }: NotificationSettingsProps) {
  const [testEmail, setTestEmail] = useState('');
  const [testPhone, setTestPhone] = useState('');
  const [testSlackWebhook, setTestSlackWebhook] = useState('');
  const [testNotificationType, setTestNotificationType] = useState('generic_test');
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [channelConfig, setChannelConfig] = useState<any>(null);
  const [showChannelDetails, setShowChannelDetails] = useState<string | null>(null);
  const [pushSubscription, setPushSubscription] = useState<PushSubscription | null>(null);
  const [isPushSupported, setIsPushSupported] = useState(false);
  const [isPushLoading, setIsPushLoading] = useState(false);

  // Load channel configuration on component mount
  useEffect(() => {
    loadChannelConfiguration();
    checkPushSupport();
    checkPushSubscription();
  }, []);

  // Check if push notifications are supported
  const checkPushSupport = () => {
    const supported = 'serviceWorker' in navigator && 'PushManager' in window;
    setIsPushSupported(supported);
  };

  // Check current push subscription
  const checkPushSubscription = async () => {
    try {
      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();
        setPushSubscription(subscription);
        
        // Sync the toggle state with actual subscription status
        const isSubscribed = !!subscription;
        updateSetting('notifications', 'push_notifications', isSubscribed);
        
        // Save to localStorage for notification service
        localStorage.setItem('push_notifications_enabled', isSubscribed.toString());
        
        // Save device tokens if subscribed
        if (isSubscribed && subscription) {
          const deviceTokens = JSON.parse(localStorage.getItem('push_device_tokens') || '[]');
          if (!deviceTokens.includes(subscription.endpoint)) {
            deviceTokens.push(subscription.endpoint);
            localStorage.setItem('push_device_tokens', JSON.stringify(deviceTokens));
          }
        }
      }
    } catch (error) {
      console.error('Error checking push subscription:', error);
    }
  };

  // Subscribe to push notifications
  const subscribeToPush = async () => {
    setIsPushLoading(true);
    try {
      if (!isPushSupported) {
        alert('Push notifications are not supported in this browser');
        return false;
      }

      // Request permission
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        alert('Push notification permission denied');
        return false;
      }

      // Get VAPID public key
      const response = await fetch('/api/notifications/vapid-public-key');
      if (!response.ok) {
        throw new Error('Failed to get VAPID public key');
      }
      
      const { publicKey } = await response.json();
      
      // Convert VAPID key to Uint8Array
      const applicationServerKey = urlBase64ToUint8Array(publicKey);

      // Register service worker
      const registration = await navigator.serviceWorker.ready;

      // Subscribe to push
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: applicationServerKey
      });

      // Send subscription to server
      const saveResponse = await fetch('/api/notifications/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscription: subscription.toJSON(),
          deviceInfo: {
            userAgent: navigator.userAgent,
            platform: navigator.platform,
            language: navigator.language,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
          }
        })
      });

      if (!saveResponse.ok) {
        throw new Error('Failed to save subscription to server');
      }

      setPushSubscription(subscription);
      
      // Save to localStorage for notification service
      localStorage.setItem('push_notifications_enabled', 'true');
      
      // Save device token
      const deviceTokens = JSON.parse(localStorage.getItem('push_device_tokens') || '[]');
      if (!deviceTokens.includes(subscription.endpoint)) {
        deviceTokens.push(subscription.endpoint);
        localStorage.setItem('push_device_tokens', JSON.stringify(deviceTokens));
      }
      
      // Refresh subscription status
      await checkPushSubscription();
      return true;
    } catch (error) {
      console.error('Error subscribing to push notifications:', error);
      alert(`Failed to subscribe to push notifications: ${error.message}`);
      return false;
    } finally {
      setIsPushLoading(false);
    }
  };

  // Unsubscribe from push notifications
  const unsubscribeFromPush = async () => {
    setIsPushLoading(true);
    try {
      if (pushSubscription) {
        await pushSubscription.unsubscribe();
        const response = await fetch('/api/notifications/unsubscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint: pushSubscription.endpoint })
        });
        
        if (!response.ok) {
          throw new Error('Failed to unsubscribe from server');
        }
        
        setPushSubscription(null);
        
        // Save to localStorage for notification service
        localStorage.setItem('push_notifications_enabled', 'false');
        
        // Remove device token
        const deviceTokens = JSON.parse(localStorage.getItem('push_device_tokens') || '[]');
        const updatedTokens = deviceTokens.filter((token: string) => token !== pushSubscription.endpoint);
        localStorage.setItem('push_device_tokens', JSON.stringify(updatedTokens));
        
        // Refresh subscription status
        await checkPushSubscription();
      }
    } catch (error) {
      console.error('Error unsubscribing from push notifications:', error);
      alert(`Failed to unsubscribe from push notifications: ${error.message}`);
    } finally {
      setIsPushLoading(false);
    }
  };

  const loadChannelConfiguration = async () => {
    try {
      const response = await fetch('/api/notifications/test-channels?businessId=test');
      const result = await response.json();
      if (result.success) {
        setChannelConfig(result.configuration);
      }
    } catch (error) {
      console.error('Failed to load channel configuration:', error);
    }
  };

  // Convert VAPID key from base64 to Uint8Array
  const urlBase64ToUint8Array = (base64String: string): Uint8Array => {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/');

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  };

  const handleTestNotification = async () => {
    if (!testEmail && !testPhone && !testSlackWebhook) {
      alert('Please enter at least one contact method to test');
      return;
    }

    setIsTesting(true);
    setTestResult(null);

    try {
      const response = await fetch('/api/notifications/test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: testEmail,
          notificationType: testNotificationType,
          businessName: 'Your Business'
        })
      });

      const result = await response.json();
      setTestResult(result);
    } catch (error) {
      setTestResult({
        success: false,
        message: 'Failed to send test notification'
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleTestAllChannels = async () => {
    setIsTesting(true);
    setTestResult(null);

    try {
      const response = await fetch('/api/notifications/test-channels', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          businessId: 'test',
          businessName: 'Your Business',
          testChannels: ['email', 'sms', 'push', 'slack'],
          testData: {
            email: testEmail,
            phone: testPhone,
            slackWebhook: testSlackWebhook
          }
        })
      });

      const result = await response.json();
      setTestResult(result);
    } catch (error) {
      setTestResult({
        success: false,
        message: 'Failed to test notification channels'
      });
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header with Description */}
      <div className="text-center pb-6 border-b border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Notification Preferences</h2>
        <p className="text-gray-600">Configure how and when you want to be notified about business activities</p>
      </div>

      {/* Notification Channels - Enhanced Card Design */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center mb-4">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Notification Channels</h3>
            <p className="text-sm text-gray-600">Choose how you want to receive notifications</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { 
              key: 'email_notifications', 
              label: 'Email Notifications', 
              icon: '📧', 
              description: 'Receive notifications via email',
              configKey: 'email'
            },
            { 
              key: 'sms_notifications', 
              label: 'SMS Notifications', 
              icon: '📱', 
              description: 'Get text message alerts',
              configKey: 'sms'
            },
            { 
              key: 'push_notifications', 
              label: 'Push Notifications', 
              icon: '🔔', 
              description: 'App-based notifications',
              configKey: 'push'
            },
            { 
              key: 'slack_notifications', 
              label: 'Slack Notifications', 
              icon: '💬', 
              description: 'Team communication alerts',
              configKey: 'slack'
            }
          ].map(({ key, label, icon, description, configKey }) => {
            const isConfigured = channelConfig?.[configKey]?.configured || false;
            const provider = channelConfig?.[configKey]?.provider || 'Not configured';
            
            return (
            <div key={key} className="relative">
              <div className="flex items-start p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all group">
                  <input
                    type="checkbox"
                    checked={settings.notifications[key as keyof typeof settings.notifications] as boolean || false}
                    onChange={async (e) => {
                      const isEnabled = e.target.checked;
                      
                      // Handle push notifications specially
                      if (configKey === 'push') {
                        if (isEnabled) {
                          console.log('Attempting to subscribe to push notifications...');
                          const success = await subscribeToPush();
                          if (success) {
                            console.log('Push subscription successful');
                            updateSetting('notifications', key, true);
                          } else {
                            console.log('Push subscription failed, resetting checkbox');
                            // Reset checkbox if subscription failed
                            e.target.checked = false;
                          }
                        } else {
                          console.log('Attempting to unsubscribe from push notifications...');
                          await unsubscribeFromPush();
                          updateSetting('notifications', key, false);
                        }
                      } else {
                        updateSetting('notifications', key, isEnabled);
                      }
                    }}
                    className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mt-0.5"
                    disabled={!isConfigured || (configKey === 'push' && isPushLoading)}
                  />
                <div className="ml-3 flex-1">
                    <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <span className="text-xl mr-2">{icon}</span>
                    <span className="font-medium text-gray-900">{label}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          isConfigured 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {isConfigured ? 'Configured' : 'Not Set Up'}
                        </span>
                        <button
                          onClick={() => setShowChannelDetails(showChannelDetails === key ? null : key)}
                          className="text-gray-400 hover:text-gray-600 transition-colors"
                          title="View configuration details"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </button>
                      </div>
                  </div>
                    <p className="text-sm text-gray-600 mt-1">{description}</p>
                    <p className="text-xs text-gray-500 mt-1">Provider: {provider}</p>
                    {configKey === 'push' && (
                      <p className="text-xs text-gray-500 mt-1">
                        Status: {isPushLoading ? '⏳ Loading...' : pushSubscription ? '✅ Subscribed' : '❌ Not subscribed'}
                      </p>
                    )}
                    
                    {/* User Email Input for Email Notifications */}
                    {configKey === 'email' && settings.notifications[key as keyof typeof settings.notifications] && (
                      <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="space-y-3">
                          <div>
                            <label className="block text-sm font-medium text-black mb-2">
                              Your Email Address
                            </label>
                            <input
                              type="email"
                              placeholder="Enter your email address to receive notifications"
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black bg-white"
                              onChange={(e) => {
                                // Save user email to localStorage
                                localStorage.setItem('user_notification_email', e.target.value);
                                // Update settings
                                updateSetting('notifications', 'user_email', e.target.value);
                              }}
                              defaultValue={localStorage.getItem('user_notification_email') || ''}
                            />
                            <p className="text-xs text-gray-600 mt-1">
                              You'll receive notifications at this email address
                            </p>
                          </div>
                          
                          <div className="flex space-x-2">
                            <button
                              onClick={() => {
                                const userEmail = localStorage.getItem('user_notification_email');
                                if (userEmail) {
                                  localStorage.setItem('user_email_enabled', 'true');
                                  alert('Email settings saved!');
                                }
                              }}
                              className="px-3 py-1 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors"
                            >
                              Save Settings
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Channel-specific configuration details */}
                    {showChannelDetails === key && (
                      <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                        <div className="text-sm">
                          <p className="font-medium text-gray-900 mb-2">Configuration Details:</p>
                          {configKey === 'email' && (
                            <div className="space-y-1">
                              <p>• Gmail SMTP (Currently configured)</p>
                              <p>• SendGrid, AWS SES, or other SMTP</p>
                              <p>• Environment variables required</p>
                              <p>• Supports HTML templates</p>
                            </div>
                          )}
                          {configKey === 'sms' && (
                            <div className="space-y-1">
                              <p>• Twilio, AWS SNS, or MessageBird</p>
                              <p>• Phone number validation</p>
                              <p>• Character limit: 160 (GSM) / 70 (Unicode)</p>
                            </div>
                          )}
                          {configKey === 'push' && (
                            <div className="space-y-1">
                              <p>• Firebase FCM or Web Push</p>
                              <p>• VAPID keys for web push</p>
                              <p>• Device token management</p>
                            </div>
                          )}
                          {configKey === 'slack' && (
                            <div className="space-y-1">
                              <p>• Webhook URL or Bot Token</p>
                              <p>• Rich message formatting</p>
                              <p>• Interactive buttons support</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                </div>
                <div className={`w-3 h-3 rounded-full transition-colors ${
                  settings.notifications[key as keyof typeof settings.notifications] as boolean ? 'bg-green-500' : 'bg-gray-300'
                }`}></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Customer Reminder Settings - Enhanced Card Design */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center mb-4">
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
            <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Customer Reminder Settings</h3>
            <p className="text-sm text-gray-600">When to send reminders to customers</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { key: 'reminder_1week', label: '1 Week Before', time: '7 days', color: 'bg-purple-100 text-purple-800' },
            { key: 'reminder_24h', label: '24 Hours Before', time: '1 day', color: 'bg-blue-100 text-blue-800' },
            { key: 'reminder_1h', label: '1 Hour Before', time: '60 min', color: 'bg-yellow-100 text-yellow-800' },
            { key: 'reminder_30min', label: '30 Minutes Before', time: '30 min', color: 'bg-red-100 text-red-800' }
          ].map(({ key, label, time, color }) => (
            <div key={key} className="relative">
              <label className="flex items-start p-4 border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition-all cursor-pointer group">
                <input
                  type="checkbox"
                  checked={settings.notifications[key as keyof typeof settings.notifications] as boolean || false}
                  onChange={(e) => updateSetting('notifications', key, e.target.checked)}
                  className="h-5 w-5 text-green-600 focus:ring-green-500 border-gray-300 rounded mt-0.5"
                />
                <div className="ml-3 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-900">{label}</span>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${color}`}>
                      {time}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">Send reminder to customer</p>
                </div>
                <div className={`w-3 h-3 rounded-full transition-colors ${
                  settings.notifications[key as keyof typeof settings.notifications] as boolean ? 'bg-green-500' : 'bg-gray-300'
                }`}></div>
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Customer Email Settings - Enhanced Card Design */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center mb-4">
          <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center mr-3">
            <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Customer Email Settings</h3>
            <p className="text-sm text-gray-600">What emails to send to your customers</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { key: 'confirmation_emails', label: 'Booking Confirmations', icon: '✅', description: 'Confirm new appointments' },
            { key: 'cancellation_emails', label: 'Cancellation Notifications', icon: '❌', description: 'Notify of cancellations' },
            { key: 'no_show_emails', label: 'No-Show Follow-ups', icon: '⏰', description: 'Follow up on missed appointments' },
            { key: 'marketing_emails', label: 'Marketing Emails', icon: '📢', description: 'Promotional content' },
            { key: 'follow_up_emails', label: 'Service Follow-ups', icon: '📋', description: 'After service completion' },
            { key: 'birthday_emails', label: 'Birthday & Anniversary', icon: '🎉', description: 'Customer relationship building' }
          ].map(({ key, label, icon, description }) => (
            <div key={key} className="relative">
              <label className="flex items-start p-4 border border-gray-200 rounded-lg hover:border-indigo-300 hover:bg-indigo-50 transition-all cursor-pointer group">
                <input
                  type="checkbox"
                  checked={settings.notifications[key as keyof typeof settings.notifications] as boolean || false}
                  onChange={(e) => updateSetting('notifications', key, e.target.checked)}
                  className="h-5 w-5 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded mt-0.5"
                />
                <div className="ml-3 flex-1">
                  <div className="flex items-center">
                    <span className="text-xl mr-2">{icon}</span>
                    <span className="font-medium text-gray-900">{label}</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{description}</p>
                </div>
                <div className={`w-3 h-3 rounded-full transition-colors ${
                  settings.notifications[key as keyof typeof settings.notifications] as boolean ? 'bg-indigo-500' : 'bg-gray-300'
                }`}></div>
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Business Notification Settings - Enhanced Card Design */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center mb-4">
          <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center mr-3">
            <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Business Notification Settings</h3>
            <p className="text-sm text-gray-600">What business events you want to be notified about</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { key: 'new_booking_notifications', label: 'New Bookings', icon: '📅', description: 'When customers book appointments' },
            { key: 'booking_changes', label: 'Booking Changes', icon: '🔄', description: 'When appointments are modified' },
            { key: 'cancellation_notifications', label: 'Cancellations', icon: '🚫', description: 'When appointments are cancelled' },
            { key: 'no_show_notifications', label: 'No-Shows', icon: '⏰', description: 'When customers don\'t show up' },
            { key: 'daily_schedule', label: 'Daily Schedule', icon: '📋', description: 'Morning overview of the day' },
            { key: 'weekly_report', label: 'Weekly Report', icon: '📊', description: 'End-of-week business summary' }
          ].map(({ key, label, icon, description }) => (
            <div key={key} className="relative">
              <label className="flex items-start p-4 border border-gray-200 rounded-lg hover:border-orange-300 hover:bg-orange-50 transition-all cursor-pointer group">
                <input
                  type="checkbox"
                  checked={settings.notifications[key as keyof typeof settings.notifications] as boolean || false}
                  onChange={(e) => updateSetting('notifications', key, e.target.checked)}
                  className="h-5 w-5 text-orange-600 focus:ring-orange-500 border-gray-300 rounded mt-0.5"
                />
                <div className="ml-3 flex-1">
                  <div className="flex items-center">
                    <span className="text-xl mr-2">{icon}</span>
                    <span className="font-medium text-gray-900">{label}</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{description}</p>
                </div>
                <div className={`w-3 h-3 rounded-full transition-colors ${
                  settings.notifications[key as keyof typeof settings.notifications] as boolean ? 'bg-orange-500' : 'bg-gray-300'
                }`}></div>
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Notification Timing & Advanced Settings - Side by Side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Notification Timing */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center mb-4">
            <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center mr-3">
              <svg className="w-5 h-5 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Notification Timing</h3>
              <p className="text-sm text-gray-600">Control when notifications are sent</p>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-start p-3 border border-gray-200 rounded-lg hover:border-teal-300 hover:bg-teal-50 transition-all">
              <input
                type="checkbox"
                checked={settings.notifications.business_hours_only || false}
                onChange={(e) => updateSetting('notifications', 'business_hours_only', e.target.checked)}
                className="h-4 w-4 text-teal-600 focus:ring-blue-500 border-gray-300 rounded mt-0.5"
              />
              <div className="ml-3 flex-1">
                <span className="font-medium text-gray-900">Business Hours Only</span>
                <p className="text-sm text-gray-600">Prevents late-night notifications</p>
              </div>
              <button
                onClick={() => changeActiveSection('general')}
                className="ml-3 px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
                title="Edit business hours"
              >
                Edit Hours
              </button>
            </div>
            
            <div className="flex items-start p-3 border border-gray-200 rounded-lg hover:border-teal-300 hover:bg-teal-50 transition-all">
              <input
                type="checkbox"
                checked={settings.notifications.quiet_hours || false}
                onChange={(e) => updateSetting('notifications', 'quiet_hours', e.target.checked)}
                className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded mt-0.5"
              />
              <div className="ml-3 flex-1">
                <span className="font-medium text-gray-900">Quiet Hours (10 PM - 8 AM)</span>
                <p className="text-sm text-gray-600">No notifications during quiet hours</p>
              </div>
              <button
                onClick={() => changeActiveSection('general')}
                className="ml-3 px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
                title="Edit business hours and timezone"
              >
                Edit Hours
              </button>
            </div>
          </div>
        </div>

        {/* Advanced Settings */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center mb-4">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
              <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Advanced Settings</h3>
              <p className="text-sm text-gray-600">Fine-tune your notification preferences</p>
            </div>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Notification Language</label>
              <select
                value={settings.notifications.language || 'en'}
                onChange={(e) => updateSetting('notifications', 'language', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900"
              >
                <option value="en">🇺🇸 English</option>
                <option value="es">🇪🇸 Spanish</option>
                <option value="fr">🇫🇷 French</option>
                <option value="de">🇩🇪 German</option>
                <option value="pt">🇵🇹 Portuguese</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Notification Priority</label>
              <select
                value={settings.notifications.priority || 'normal'}
                onChange={(e) => updateSetting('notifications', 'priority', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900"
              >
                <option value="low">🔴 Low - Only important notifications</option>
                <option value="normal">🟡 Normal - Standard notifications</option>
                <option value="high">🟢 High - All notifications</option>
              </select>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
} 