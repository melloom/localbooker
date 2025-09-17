/**
 * Service Worker for Push Notifications
 * Handles incoming push notifications and displays them to users
 */

// Service Worker version
const CACHE_NAME = 'schedulely-push-v1';

// Install event - cache resources
self.addEventListener('install', (event) => {
  console.log('Service Worker: Installing...');
  self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activating...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Service Worker: Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Push event - handle incoming push notifications
self.addEventListener('push', (event) => {
  console.log('Service Worker: Push received');
  
  let notificationData = {
    title: 'Schedulely Business',
    body: 'You have a new notification',
    icon: '/icon-192x192.png',
    badge: '/badge-72x72.png',
    tag: 'schedulely-notification',
    requireInteraction: false,
    actions: []
  };

  // Parse push data if available
  if (event.data) {
    try {
      const data = event.data.json();
      notificationData = {
        ...notificationData,
        ...data,
        data: data.data || {}
      };
    } catch (error) {
      console.error('Service Worker: Error parsing push data:', error);
      notificationData.body = event.data.text() || notificationData.body;
    }
  }

  // Add action buttons based on notification type
  if (notificationData.data && notificationData.data.type) {
    switch (notificationData.data.type) {
      case 'booking_confirmation':
        notificationData.actions = [
          {
            action: 'view_booking',
            title: 'View Booking',
            icon: '/icons/view.png'
          },
          {
            action: 'reschedule',
            title: 'Reschedule',
            icon: '/icons/calendar.png'
          }
        ];
        break;
      case 'booking_reminder':
        notificationData.actions = [
          {
            action: 'view_booking',
            title: 'View Details',
            icon: '/icons/view.png'
          },
          {
            action: 'directions',
            title: 'Get Directions',
            icon: '/icons/location.png'
          }
        ];
        break;
      case 'security_alert':
        notificationData.requireInteraction = true;
        notificationData.actions = [
          {
            action: 'view_security',
            title: 'View Details',
            icon: '/icons/security.png'
          }
        ];
        break;
    }
  }

  // Show notification
  event.waitUntil(
    self.registration.showNotification(notificationData.title, notificationData)
  );
});

// Notification click event
self.addEventListener('notificationclick', (event) => {
  console.log('Service Worker: Notification clicked');
  
  event.notification.close();

  const action = event.action;
  const notificationData = event.notification.data || {};

  let url = '/dashboard';
  
  // Determine URL based on action or notification type
  if (action) {
    switch (action) {
      case 'view_booking':
        url = notificationData.bookingId ? `/bookings/${notificationData.bookingId}` : '/dashboard';
        break;
      case 'reschedule':
        url = notificationData.bookingId ? `/bookings/${notificationData.bookingId}/reschedule` : '/bookings';
        break;
      case 'directions':
        url = notificationData.location ? `https://maps.google.com/?q=${encodeURIComponent(notificationData.location)}` : '/dashboard';
        break;
      case 'view_security':
        url = '/dashboard/security';
        break;
      default:
        url = '/dashboard';
    }
  } else if (notificationData.type) {
    switch (notificationData.type) {
      case 'booking_confirmation':
      case 'booking_reminder':
        url = notificationData.bookingId ? `/bookings/${notificationData.bookingId}` : '/bookings';
        break;
      case 'security_alert':
        url = '/dashboard/security';
        break;
      case 'new_booking':
        url = '/dashboard/bookings';
        break;
      default:
        url = '/dashboard';
    }
  }

  // Open or focus the app
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // Check if app is already open
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          client.focus();
          client.navigate(url);
          return;
        }
      }
      
      // Open new window if app is not open
      if (clients.openWindow) {
        return clients.openWindow(url);
      }
    })
  );
});

// Background sync for offline functionality
self.addEventListener('sync', (event) => {
  console.log('Service Worker: Background sync triggered');
  
  if (event.tag === 'notification-sync') {
    event.waitUntil(
      // Handle any pending notification tasks
      handleNotificationSync()
    );
  }
});

// Handle notification sync
async function handleNotificationSync() {
  try {
    // This would typically sync any pending notifications
    // or retry failed notification deliveries
    console.log('Service Worker: Handling notification sync');
  } catch (error) {
    console.error('Service Worker: Error in notification sync:', error);
  }
}

// Message event - handle messages from main thread
self.addEventListener('message', (event) => {
  console.log('Service Worker: Message received:', event.data);
  
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Error handling
self.addEventListener('error', (event) => {
  console.error('Service Worker: Error occurred:', event.error);
});

self.addEventListener('unhandledrejection', (event) => {
  console.error('Service Worker: Unhandled promise rejection:', event.reason);
});