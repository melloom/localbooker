// Firebase configuration for analytics only
import { initializeApp } from "firebase/app";
import { getAnalytics, Analytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAyI_SvL2oVnvRg2ct9zDQ4b_O5pywc9R4",
  authDomain: "localbooker-30b0b.firebaseapp.com",
  projectId: "localbooker-30b0b",
  storageBucket: "localbooker-30b0b.firebasestorage.app",
  messagingSenderId: "318629836672",
  appId: "1:318629836672:web:f56d946e51f1e12a2f7365",
  measurementId: "G-8SYDX5HMC4"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Analytics (only in browser environment)
let analytics: Analytics | null = null;

if (typeof window !== 'undefined') {
  try {
    analytics = getAnalytics(app);
    console.log('✅ Firebase Analytics initialized');
  } catch (error) {
    console.warn('⚠️ Firebase Analytics initialization failed:', error);
  }
}

// Export analytics instance
export { analytics };

// Export app instance for other Firebase services if needed
export { app };

// Analytics helper functions
export const trackEvent = (eventName: string, parameters?: Record<string, any>) => {
  if (analytics) {
    try {
      // Note: You'll need to import logEvent from firebase/analytics
      // For now, just log to console in development
      if (process.env.NODE_ENV === 'development') {
        console.log('📊 Analytics Event:', eventName, parameters);
      }
    } catch (error) {
      console.warn('Analytics tracking failed:', error);
    }
  }
};

export const trackPageView = (pageName: string) => {
  if (analytics) {
    try {
      // Note: You'll need to import logEvent from firebase/analytics
      // For now, just log to console in development
      if (process.env.NODE_ENV === 'development') {
        console.log('📊 Page View:', pageName);
      }
    } catch (error) {
      console.warn('Analytics page tracking failed:', error);
    }
  }
};