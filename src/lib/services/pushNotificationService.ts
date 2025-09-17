/**
 * Push Notification Service
 * Supports web push notifications and mobile app notifications
 */

export interface PushNotificationData {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  image?: string;
  data?: any;
  actions?: PushAction[];
  requireInteraction?: boolean;
  silent?: boolean;
  tag?: string;
  timestamp?: number;
}

export interface PushAction {
  action: string;
  title: string;
  icon?: string;
}

export interface PushSubscription {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

export interface PushResult {
  success: boolean;
  messageId?: string;
  error?: string;
  failedSubscriptions?: string[];
}

export class PushNotificationService {
  private static instance: PushNotificationService;
  private vapidKeys: { publicKey: string; privateKey: string } | null = null;

  private constructor() {
    this.initializeVAPIDKeys();
  }

  public static getInstance(): PushNotificationService {
    if (!PushNotificationService.instance) {
      PushNotificationService.instance = new PushNotificationService();
    }
    return PushNotificationService.instance;
  }

  /**
   * Initialize VAPID keys for web push
   */
  private initializeVAPIDKeys(): void {
    if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
      this.vapidKeys = {
        publicKey: process.env.VAPID_PUBLIC_KEY,
        privateKey: process.env.VAPID_PRIVATE_KEY
      };
    }
  }

  /**
   * Send push notification to multiple devices
   */
  async sendPushNotification(
    deviceTokens: string[],
    notificationData: PushNotificationData
  ): Promise<boolean> {
    try {
      const results = await Promise.allSettled(
        deviceTokens.map(token => this.sendToDevice(token, notificationData))
      );

      const successCount = results.filter(result => 
        result.status === 'fulfilled' && result.value.success
      ).length;

      console.log(`Push notifications sent: ${successCount}/${deviceTokens.length}`);
      return successCount > 0;

    } catch (error) {
      console.error('Push notification error:', error);
      return false;
    }
  }

  /**
   * Send push notification to a single device
   */
  private async sendToDevice(
    deviceToken: string,
    notificationData: PushNotificationData
  ): Promise<PushResult> {
    try {
      // Determine if this is a web push subscription or mobile device token
      if (deviceToken.startsWith('https://')) {
        return await this.sendWebPush(deviceToken, notificationData);
      } else {
        return await this.sendMobilePush(deviceToken, notificationData);
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Send web push notification
   */
  private async sendWebPush(
    subscriptionEndpoint: string,
    notificationData: PushNotificationData
  ): Promise<PushResult> {
    try {
      if (!this.vapidKeys) {
        throw new Error('VAPID keys not configured');
      }

      const webpush = require('web-push');
      webpush.setVapidDetails(
        'mailto:your-email@example.com',
        this.vapidKeys.publicKey,
        this.vapidKeys.privateKey
      );

      const payload = JSON.stringify({
        title: notificationData.title,
        body: notificationData.body,
        icon: notificationData.icon || '/icon-192x192.png',
        badge: notificationData.badge || '/badge-72x72.png',
        image: notificationData.image,
        data: notificationData.data,
        actions: notificationData.actions,
        requireInteraction: notificationData.requireInteraction,
        silent: notificationData.silent,
        tag: notificationData.tag,
        timestamp: notificationData.timestamp || Date.now()
      });

      const result = await webpush.sendNotification(
        subscriptionEndpoint,
        payload
      );

      return {
        success: true,
        messageId: result.headers?.['location'] || `webpush_${Date.now()}`
      };

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Web push failed'
      };
    }
  }

  /**
   * Send mobile push notification (Firebase FCM) - Optional Feature
   * Note: This requires Firebase Admin SDK to be installed
   */
  private async sendMobilePush(
    deviceToken: string,
    notificationData: PushNotificationData
  ): Promise<PushResult> {
    try {
      // Check if Firebase Admin SDK is available
      let admin;
      try {
        admin = require('firebase-admin');
      } catch (error) {
        console.warn('Firebase Admin SDK not installed. Mobile push notifications disabled.');
        return {
          success: false,
          error: 'Firebase Admin SDK not installed. Mobile push notifications are disabled.'
        };
      }
      
      // Check if Firebase environment variables are configured
      if (!process.env.FIREBASE_PROJECT_ID || !process.env.FIREBASE_PRIVATE_KEY) {
        console.warn('Firebase environment variables not configured. Mobile push notifications disabled.');
        return {
          success: false,
          error: 'Firebase environment variables not configured. Mobile push notifications are disabled.'
        };
      }
      
      // Initialize Firebase Admin if not already done
      if (!admin.apps.length) {
        const serviceAccount = {
          type: 'service_account',
          project_id: process.env.FIREBASE_PROJECT_ID,
          private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
          private_key: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
          client_email: process.env.FIREBASE_CLIENT_EMAIL,
          client_id: process.env.FIREBASE_CLIENT_ID,
          auth_uri: 'https://accounts.google.com/o/oauth2/auth',
          token_uri: 'https://oauth2.googleapis.com/token',
          auth_provider_x509_cert_url: 'https://www.googleapis.com/oauth2/v1/certs',
          client_x509_cert_url: `https://www.googleapis.com/robot/v1/metadata/x509/${process.env.FIREBASE_CLIENT_EMAIL}`
        };

        admin.initializeApp({
          credential: admin.credential.cert(serviceAccount)
        });
      }

      const message = {
        notification: {
          title: notificationData.title,
          body: notificationData.body,
          imageUrl: notificationData.image
        },
        data: {
          ...notificationData.data,
          timestamp: notificationData.timestamp?.toString() || Date.now().toString()
        },
        android: {
          notification: {
            icon: notificationData.icon || 'ic_notification',
            color: '#4285f4',
            sound: notificationData.silent ? undefined : 'default'
          }
        },
        apns: {
          payload: {
            aps: {
              sound: notificationData.silent ? undefined : 'default',
              badge: 1
            }
          }
        },
        token: deviceToken
      };

      const result = await admin.messaging().send(message);
      
      return {
        success: true,
        messageId: result
      };

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Mobile push failed'
      };
    }
  }

  /**
   * Subscribe user to push notifications
   */
  async subscribeUser(
    userId: string,
    subscription: PushSubscription,
    deviceInfo?: any
  ): Promise<boolean> {
    try {
      // This would typically save to database
      console.log('User subscribed to push notifications:', {
        userId,
        endpoint: subscription.endpoint,
        deviceInfo
      });

      // In a real implementation, you would save this to your database
      // await supabase
      //   .from('push_subscriptions')
      //   .insert({
      //     user_id: userId,
      //     endpoint: subscription.endpoint,
      //     p256dh_key: subscription.keys.p256dh,
      //     auth_key: subscription.keys.auth,
      //     device_info: deviceInfo,
      //     created_at: new Date().toISOString()
      //   });

      return true;

    } catch (error) {
      console.error('Failed to subscribe user:', error);
      return false;
    }
  }

  /**
   * Unsubscribe user from push notifications
   */
  async unsubscribeUser(userId: string, endpoint: string): Promise<boolean> {
    try {
      // This would typically remove from database
      console.log('User unsubscribed from push notifications:', {
        userId,
        endpoint
      });

      // In a real implementation, you would remove this from your database
      // await supabase
      //   .from('push_subscriptions')
      //   .delete()
      //   .eq('user_id', userId)
      //   .eq('endpoint', endpoint);

      return true;

    } catch (error) {
      console.error('Failed to unsubscribe user:', error);
      return false;
    }
  }

  /**
   * Get user's push subscriptions
   */
  async getUserSubscriptions(userId: string): Promise<PushSubscription[]> {
    try {
      // This would typically fetch from database
      // For now, return empty array
      return [];

    } catch (error) {
      console.error('Failed to get user subscriptions:', error);
      return [];
    }
  }

  /**
   * Send notification to all users
   */
  async sendToAllUsers(notificationData: PushNotificationData): Promise<PushResult> {
    try {
      // This would typically fetch all active subscriptions from database
      const allSubscriptions = await this.getAllActiveSubscriptions();
      
      if (allSubscriptions.length === 0) {
        return {
          success: false,
          error: 'No active subscriptions found'
        };
      }

      const results = await Promise.allSettled(
        allSubscriptions.map(sub => this.sendToDevice(sub.endpoint, notificationData))
      );

      const successCount = results.filter(result => 
        result.status === 'fulfilled' && result.value.success
      ).length;

      const failedSubscriptions = results
        .map((result, index) => result.status === 'rejected' ? allSubscriptions[index].endpoint : null)
        .filter(Boolean) as string[];

      return {
        success: successCount > 0,
        messageId: `broadcast_${Date.now()}`,
        failedSubscriptions
      };

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Broadcast failed'
      };
    }
  }

  /**
   * Get all active push subscriptions
   */
  private async getAllActiveSubscriptions(): Promise<PushSubscription[]> {
    try {
      // This would typically fetch from database
      // For now, return empty array
      return [];

    } catch (error) {
      console.error('Failed to get active subscriptions:', error);
      return [];
    }
  }

  /**
   * Generate VAPID keys (for development)
   */
  generateVAPIDKeys(): { publicKey: string; privateKey: string } {
    try {
      const webpush = require('web-push');
      const vapidKeys = webpush.generateVAPIDKeys();
      
      console.log('Generated VAPID keys:');
      console.log('Public Key:', vapidKeys.publicKey);
      console.log('Private Key:', vapidKeys.privateKey);
      
      return vapidKeys;

    } catch (error) {
      console.error('Failed to generate VAPID keys:', error);
      throw error;
    }
  }

  /**
   * Validate push subscription
   */
  validateSubscription(subscription: any): boolean {
    try {
      return (
        subscription &&
        typeof subscription === 'object' &&
        typeof subscription.endpoint === 'string' &&
        subscription.keys &&
        typeof subscription.keys.p256dh === 'string' &&
        typeof subscription.keys.auth === 'string'
      );
    } catch (error) {
      return false;
    }
  }
}

// Export singleton instance
export const pushNotificationService = PushNotificationService.getInstance();