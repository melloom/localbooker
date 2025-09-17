import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useNotification } from './Notification';
import {
  GeneralSettings,
  BookingSettings,
  NotificationSettings,
  BillingSettings,
  PageCustomizationSettings,
  IntegrationSettings,
  SecuritySettings
} from './settings';
import ServiceCategoryManager from './ServiceCategoryManager';

interface BusinessSettingsProps {
  businessData: any;
  onBusinessUpdate: (updatedData: any) => void;
  initialSection?: 'general' | 'booking' | 'notifications' | 'billing' | 'page-customization' | 'integrations' | 'security' | 'services';
}

export default function BusinessSettings({ businessData, onBusinessUpdate, initialSection = 'billing' }: BusinessSettingsProps) {
  const [loading, setLoading] = useState(false);
  const [activeSection, setActiveSection] = useState<'general' | 'booking' | 'notifications' | 'billing' | 'page-customization' | 'integrations' | 'security' | 'services'>(initialSection);
  const [activeSubSection, setActiveSubSection] = useState<string | undefined>(undefined);
  const { showNotification } = useNotification();
  const [settings, setSettings] = useState({
    // General Settings
    business_hours: {
      monday: { open: '09:00', close: '17:00', closed: false },
      tuesday: { open: '09:00', close: '17:00', closed: false },
      wednesday: { open: '09:00', close: '17:00', closed: false },
      thursday: { open: '09:00', close: '17:00', closed: false },
      friday: { open: '09:00', close: '17:00', closed: false },
      saturday: { open: '09:00', close: '17:00', closed: false },
      sunday: { open: '09:00', close: '17:00', closed: true }
    },
    
    // General Business Info
    general: {
      holidays_closures: '',
      business_description: '',
      special_instructions: ''
    },
    
    // Booking Settings
    booking_settings: {
      advance_booking_limit: 30, // days
      same_day_booking: true,
      buffer_time: 15, // minutes between appointments
      max_bookings_per_day: 20,
      require_confirmation: false,
      allow_cancellations: true,
      cancellation_notice: 24, // hours
      no_show_policy: 'charge_full',
      deposit_required: false,
      deposit_percentage: 25
    },
    
    // Notification Settings
    notifications: {
      email_notifications: true,
      sms_notifications: false,
      push_notifications: false,
      slack_notifications: false,
      reminder_24h: true,
      reminder_1h: true,
      reminder_30min: false,
      reminder_1week: false,
      confirmation_emails: true,
      cancellation_emails: true,
      no_show_emails: true,
      marketing_emails: false,
      follow_up_emails: false,
      birthday_emails: false,
      new_booking_notifications: true,
      booking_changes: true,
      cancellation_notifications: true,
      no_show_notifications: true,
      daily_schedule: false,
      weekly_report: false,
      business_hours_only: false,
      quiet_hours: false,
      language: 'en',
      priority: 'normal'
    },
    
    // Billing Settings
    billing: {
      currency: 'USD',
      tax_rate: 0,
      tax_inclusive: false,
      late_fee: 0,
      late_fee_days: 7,
      payment_methods: ['credit_card', 'cash'],
      auto_invoice: false,
      invoice_terms: 'Net 30'
    },
    
    // Integration Settings
    integrations: {
      google_calendar: false,
      outlook_calendar: false,
      stripe: false,
      paypal: false,
      quickbooks: false,
      mailchimp: false
    },
    
    // Security Settings
    security: {
      two_factor_auth: false,
      session_timeout: 30, // minutes
      password_expiry: 90, // days
      login_attempts: 5,
      ip_whitelist: [],
      audit_logging: true
    }
  });

  const [saving, setSaving] = useState(false);

  // Update activeSection when initialSection prop changes
  useEffect(() => {
    if (initialSection) {
      setActiveSection(initialSection);
    }
  }, [initialSection]);

  useEffect(() => {
    if (businessData) {
      // Load existing settings if available, with fallbacks for missing values
      if (businessData.settings) {
        const mergedSettings = {
          ...settings,
          ...businessData.settings,
          general: {
            holidays_closures: '',
            business_description: '',
            special_instructions: '',
            ...businessData.settings.general
          },
          booking_settings: {
            advance_booking_limit: 30,
            same_day_booking: true,
            buffer_time: 15,
            max_bookings_per_day: 20,
            require_confirmation: false,
            allow_cancellations: true,
            cancellation_notice: 24,
            no_show_policy: 'charge_full',
            deposit_required: false,
            deposit_percentage: 25,
            ...businessData.settings.booking_settings
          }
        };
        setSettings(mergedSettings);
      }
    }
  }, [businessData]);

  const handleSaveSettings = async () => {
    if (!businessData) {
      console.log('No business data available');
      return;
    }
    
    // Validate business hours data before saving
    const businessHours = settings.business_hours;
    for (const [day, hours] of Object.entries(businessHours)) {
      if (!hours.closed && (!hours.open || !hours.close)) {
        console.log(`Please set both opening and closing times for ${day} or mark it as closed.`);
        return;
      }
    }
    
    setSaving(true);
    try {
      console.log('Saving settings:', settings);
      console.log('Business ID:', businessData.id);
      console.log('Business hours to save:', businessHours);
      
      const { data, error } = await supabase
        .from('businesses')
        .update({
          settings: settings,
          page_enabled: businessData.page_enabled,
          page_title: businessData.page_title,
          page_description: businessData.page_description,
          page_welcome_message: businessData.page_welcome_message,
          page_template: businessData.page_template,
          updated_at: new Date().toISOString()
        })
        .eq('id', businessData.id)
        .select();

      if (error) {
        console.error('Supabase error saving settings:', error);
        console.error('Error details:', JSON.stringify(error, null, 2));
        console.error('Error code:', error.code);
        console.error('Error hint:', error.hint);
        
        let errorMessage = 'Failed to save settings';
        if (error.message) {
          errorMessage += `: ${error.message}`;
        } else if (error.details) {
          errorMessage += `: ${error.details}`;
        } else if (error.hint) {
          errorMessage += `: ${error.hint}`;
        }
        
        console.log('Error saving settings:', errorMessage);
        showNotification('Failed to save settings. Please try again.', 'error');
        return;
      }

      console.log('Settings saved successfully:', data);
      
      // Update local business data
      onBusinessUpdate({ ...businessData, settings });
      showNotification('Settings saved successfully!', 'success');
      
    } catch (error) {
      console.error('Exception saving settings:', error);
      console.error('Error details:', JSON.stringify(error, null, 2));
      const errorMsg = `Failed to save settings: ${error instanceof Error ? error.message : 'Unknown error'}`;
      console.log(errorMsg);
      showNotification(errorMsg, 'error');
    } finally {
      setSaving(false);
    }
  };

  const updateSetting = (section: string, key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section as keyof typeof prev],
        [key]: value
      }
    }));
  };

  const updateNestedSetting = (section: string, subsection: string, key: string, value: any) => {
    setSettings(prev => {
      const currentSection = prev[section as keyof typeof prev] as any;
      const currentSubsection = currentSection?.[subsection] as any;
      
      return {
        ...prev,
        [section]: {
          ...currentSection,
          [subsection]: {
            ...currentSubsection,
            [key]: value
          }
        }
      };
    });
  };

  // Function to change active section (for edit buttons)
  const changeActiveSection = (section: 'general' | 'booking' | 'notifications' | 'billing' | 'page-customization' | 'integrations' | 'security' | 'services', subSection?: string) => {
    setActiveSection(section);
    setActiveSubSection(subSection);
    
    // If a sub-section is specified, scroll to it after the component renders
    if (subSection) {
      setTimeout(() => {
        const element = document.getElementById(subSection);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
          // Add a highlight effect
          element.classList.add('ring-2', 'ring-blue-500', 'ring-opacity-50');
          setTimeout(() => {
            element.classList.remove('ring-2', 'ring-blue-500', 'ring-opacity-50');
          }, 2000);
        }
      }, 100);
    }
  };

  const renderSectionContent = () => {
    switch (activeSection) {
      case 'general':
    return (
          <GeneralSettings
            settings={settings}
            updateSetting={updateSetting}
            updateNestedSetting={updateNestedSetting}
            changeActiveSection={changeActiveSection}
            initialTab={activeSubSection}
          />
        );
      case 'booking':
        return (
          <BookingSettings
            settings={settings}
            updateSetting={updateSetting}
            changeActiveSection={changeActiveSection}
          />
        );
      case 'notifications':
        return (
          <NotificationSettings
            settings={settings}
            updateSetting={updateSetting}
            changeActiveSection={changeActiveSection}
          />
        );
      case 'billing':
    return (
          <BillingSettings
            settings={settings}
            updateSetting={updateSetting}
            businessData={businessData}
            onBusinessUpdate={onBusinessUpdate}
            changeActiveSection={changeActiveSection}
          />
        );
      case 'page-customization':
    return (
          <PageCustomizationSettings
            businessData={businessData}
            onBusinessUpdate={onBusinessUpdate}
            changeActiveSection={changeActiveSection}
          />
        );
      case 'integrations':
    return (
          <IntegrationSettings
            settings={settings}
            updateSetting={updateSetting}
            changeActiveSection={changeActiveSection}
          />
        );
      case 'security':
        return (
          <SecuritySettings
            settings={settings}
            updateSetting={updateSetting}
            changeActiveSection={changeActiveSection}
          />
        );
      case 'services':
        return (
          <ServiceCategoryManager
            businessId={businessData?.id}
            onUpdate={() => {
              // Refresh business data after services update
              if (businessData?.id) {
                // You might want to implement a refresh function here
                console.log('Services updated, refreshing business data...');
              }
            }}
            changeActiveSection={changeActiveSection}
          />
        );
      default:
        return (
          <GeneralSettings
            settings={settings}
            updateSetting={updateSetting}
            updateNestedSetting={updateNestedSetting}
            changeActiveSection={changeActiveSection}
          />
        );
    }
  };

  return (
    <div className="relative">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Business Settings</h2>
        <p className="text-gray-600">Configure your business preferences, policies, and integrations</p>
      </div>

      {/* Settings Navigation */}
      <div className="bg-white rounded-lg shadow mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            {[
              { id: 'general', name: 'General', icon: '⚙️' },
              { id: 'booking', name: 'Booking', icon: '📅' },
              { id: 'notifications', name: 'Notifications', icon: '🔔' },
              { id: 'billing', name: 'Billing', icon: '💰' },
              { id: 'page-customization', name: 'Page Customization', icon: '🎨' },
              { id: 'integrations', name: 'Integrations', icon: '🔗' },
              { id: 'security', name: 'Security', icon: '🔒' },
              { id: 'services', name: 'Services', icon: '🛠️' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveSection(tab.id as any)}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeSection === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Settings Content */}
        <div className="p-6 pb-24">
          {renderSectionContent()}
        </div>
      </div>

      {/* Sticky Save Button - Floating Button Only */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={handleSaveSettings}
          disabled={saving}
          className="px-8 py-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:scale-105"
        >
          {saving ? (
            <>
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Saving...
            </>
          ) : (
            '💾 Save Settings'
          )}
        </button>
      </div>
    </div>
  );
} 