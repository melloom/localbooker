"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { loginEventTracker } from '@/lib/services/loginEventTracker';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signUp: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<{ error: any; success?: boolean }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    // Track login event if successful
    if (!error) {
      try {
        // Get the current user from the session
        const { data: { user: currentUser } } = await supabase.auth.getUser();
        
        if (currentUser) {
          // Get business ID for the user
          const { data: businessData } = await supabase
            .from('businesses')
            .select('id')
            .eq('owner_id', currentUser.id)
            .single();

          if (businessData) {
            // Check if this is a new device or trusted device
            const deviceInfo = await import('@/lib/utils/deviceFingerprint');
            const isTrusted = await deviceInfo.isDeviceTrusted(currentUser.id);
            
            await loginEventTracker.trackSuccessfulLogin(
              businessData.id,
              currentUser.id,
              !isTrusted, // isNewDevice
              isTrusted    // isTrustedDevice
            );
          }
        }
      } catch (trackingError) {
        console.error('Error tracking login event:', trackingError);
        // Don't fail the login if tracking fails
      }
    }

    return { error };
  };

  const signUp = async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
    });
    return { error };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    // Redirect to landing page after sign out
    if (typeof window !== 'undefined') {
      // Use window.location.href for immediate redirect to avoid any auth state issues
      window.location.href = '/';
    }
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    try {
      // Don't attempt to re-authenticate with the current password
      // Instead, just try to update the password directly
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) {
        console.error('Password update error:', updateError);
        return { 
          error: { 
            message: updateError.message || 'Failed to update password. Please check your current password and try again.' 
          } 
        };
      }

      return { success: true, error: null };
    } catch (error) {
      console.error('Change password exception:', error);
      return { 
        error: { 
          message: 'An unexpected error occurred while changing password' 
        } 
      };
    }
  };

  const value = {
    user,
    session,
    loading,
    signIn,
    signUp,
    signOut,
    changePassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
} 