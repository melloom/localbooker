'use client';

import React, { useState, useEffect } from 'react';

interface PushNotificationSubscriptionProps {
  onSubscriptionChange?: (subscription: PushSubscription | null) => void;
  onError?: (error: string) => void;
  className?: string;
}

export default function PushNotificationSubscription({ 
  onSubscriptionChange, 
  onError,
  className = '' 
}: PushNotificationSubscriptionProps) {
  const [isSupported, setIsSupported] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [subscription, setSubscription] = useState<PushSubscription | null>(null);
  const [permission, setPermission] = useState<NotificationPermission>('default');

  useEffect(() => {
    checkSupport();
    checkSubscription();
    checkPermission();
  }, []);

  const checkSupport = () => {
    const supported = 'serviceWorker' in navigator && 'PushManager' in window;
    setIsSupported(supported);
    
    if (!supported) {
      onError?.('Push notifications are not supported in this browser');
    }
  };

  const checkPermission = () => {
    if ('Notification' in window) {
      setPermission(Notification.permission);
    }
  };

  const checkSubscription = async () => {
    try {
      const registration = await navigator.serviceWorker.ready;
      const sub = await registration.pushManager.getSubscription();
      setSubscription(sub);
      setIsSubscribed(!!sub);
      onSubscriptionChange?.(sub);
    } catch (error) {
      console.error('Error checking subscription:', error);
      onError?.('Failed to check push notification subscription');
    }
  };

  const requestPermission = async (): Promise<boolean> => {
    if (!('Notification' in window)) {
      onError?.('This browser does not support notifications');
      return false;
    }

    try {
      const permission = await Notification.requestPermission();
      setPermission(permission);
      
      if (permission === 'granted') {
        return true;
      } else if (permission === 'denied') {
        onError?.('Notification permission denied. Please enable notifications in your browser settings.');
        return false;
      } else {
        onError?.('Notification permission not granted');
        return false;
      }
    } catch (error) {
      console.error('Error requesting permission:', error);
      onError?.('Failed to request notification permission');
      return false;
    }
  };

  const subscribeToPush = async () => {
    if (!isSupported) {
      onError?.('Push notifications are not supported');
      return;
    }

    setIsLoading(true);

    try {
      // Request permission first
      const hasPermission = await requestPermission();
      if (!hasPermission) {
        setIsLoading(false);
        return;
      }

      // Get VAPID public key
      const response = await fetch('/api/notifications/vapid-public-key');
      if (!response.ok) {
        throw new Error('Failed to get VAPID public key');
      }
      
      const { publicKey } = await response.json();
      
      // Convert VAPID key
      const applicationServerKey = urlBase64ToUint8Array(publicKey);
      
      // Subscribe to push notifications
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: applicationServerKey
      });

      // Save subscription to server
      const saveResponse = await fetch('/api/notifications/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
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
        throw new Error('Failed to save subscription');
      }

      setSubscription(subscription);
      setIsSubscribed(true);
      onSubscriptionChange?.(subscription);
      
    } catch (error) {
      console.error('Error subscribing to push notifications:', error);
      onError?.(error instanceof Error ? error.message : 'Failed to subscribe to push notifications');
    } finally {
      setIsLoading(false);
    }
  };

  const unsubscribeFromPush = async () => {
    if (!subscription) return;

    setIsLoading(true);

    try {
      // Unsubscribe from push notifications
      await subscription.unsubscribe();

      // Remove subscription from server
      await fetch('/api/notifications/unsubscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          endpoint: subscription.endpoint
        })
      });

      setSubscription(null);
      setIsSubscribed(false);
      onSubscriptionChange?.(null);
      
    } catch (error) {
      console.error('Error unsubscribing from push notifications:', error);
      onError?.(error instanceof Error ? error.message : 'Failed to unsubscribe from push notifications');
    } finally {
      setIsLoading(false);
    }
  };

  const testNotification = async () => {
    if (!isSubscribed) {
      onError?.('Please subscribe to push notifications first');
      return;
    }

    try {
      const response = await fetch('/api/notifications/test-push', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subscription: subscription?.toJSON()
        })
      });

      if (!response.ok) {
        throw new Error('Failed to send test notification');
      }

      const result = await response.json();
      if (!result.success) {
        throw new Error(result.error || 'Test notification failed');
      }
      
    } catch (error) {
      console.error('Error testing notification:', error);
      onError?.(error instanceof Error ? error.message : 'Failed to test notification');
    }
  };

  // Convert VAPID key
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

  if (!isSupported) {
    return (
      <div className={`p-4 bg-yellow-50 border border-yellow-200 rounded-lg ${className}`}>
        <div className="flex items-center">
          <svg className="w-5 h-5 text-yellow-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
          <span className="text-yellow-800 font-medium">Push notifications are not supported in this browser</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Permission Status */}
      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center">
          <span className="text-lg mr-2">🔔</span>
          <div>
            <h3 className="font-medium text-gray-900">Push Notifications</h3>
            <p className="text-sm text-gray-600">
              {permission === 'granted' ? 'Permission granted' : 
               permission === 'denied' ? 'Permission denied' : 
               'Permission not requested'}
            </p>
          </div>
        </div>
        <div className={`w-3 h-3 rounded-full ${
          permission === 'granted' ? 'bg-green-500' : 
          permission === 'denied' ? 'bg-red-500' : 
          'bg-yellow-500'
        }`}></div>
      </div>

      {/* Subscription Status */}
      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center">
          <span className="text-lg mr-2">📱</span>
          <div>
            <h3 className="font-medium text-gray-900">Subscription Status</h3>
            <p className="text-sm text-gray-600">
              {isSubscribed ? 'Subscribed to push notifications' : 'Not subscribed'}
            </p>
          </div>
        </div>
        <div className={`w-3 h-3 rounded-full ${
          isSubscribed ? 'bg-green-500' : 'bg-gray-400'
        }`}></div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3">
        {!isSubscribed ? (
          <button
            onClick={subscribeToPush}
            disabled={isLoading || permission === 'denied'}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? 'Subscribing...' : 'Subscribe to Push Notifications'}
          </button>
        ) : (
          <>
            <button
              onClick={unsubscribeFromPush}
              disabled={isLoading}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? 'Unsubscribing...' : 'Unsubscribe'}
            </button>
            <button
              onClick={testNotification}
              disabled={isLoading}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              Test Notification
            </button>
          </>
        )}
      </div>

      {/* Help Text */}
      <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded-lg">
        <p className="font-medium mb-1">💡 About Push Notifications:</p>
        <ul className="space-y-1">
          <li>• Get instant alerts for new bookings and important updates</li>
          <li>• Works even when the app is not open</li>
          <li>• You can unsubscribe at any time</li>
          <li>• Notifications respect your device's Do Not Disturb settings</li>
        </ul>
      </div>

      {/* Permission Denied Help */}
      {permission === 'denied' && (
        <div className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
          <p className="font-medium mb-1">⚠️ Permission Denied:</p>
          <p>To enable push notifications, please:</p>
          <ol className="list-decimal list-inside space-y-1 mt-1">
            <li>Click the notification icon in your browser's address bar</li>
            <li>Select "Allow" for notifications</li>
            <li>Refresh this page and try again</li>
          </ol>
        </div>
      )}
    </div>
  );
}