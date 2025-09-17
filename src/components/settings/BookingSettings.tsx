import React, { useState } from 'react';
import {
  CalendarIcon,
  ClockIcon,
  CurrencyDollarIcon,
  UserGroupIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XMarkIcon,
  Cog6ToothIcon,
  BellIcon,
  ShieldCheckIcon,
  ChartBarIcon,
  AdjustmentsHorizontalIcon,
  InformationCircleIcon,
  PlusIcon,
  MinusIcon,
  ChatBubbleLeftRightIcon
} from '@heroicons/react/24/outline';

interface BookingSettingsProps {
  settings: any;
  updateSetting: (section: string, key: string, value: any) => void;
  changeActiveSection: (section: 'general' | 'booking' | 'notifications' | 'billing' | 'page-customization' | 'integrations' | 'security' | 'services') => void;
}

export default function BookingSettings({ settings, updateSetting, changeActiveSection }: BookingSettingsProps) {
  const [activeTab, setActiveTab] = useState('scheduling');
  const [showTooltip, setShowTooltip] = useState<string | null>(null);

  // Helper function to handle number input changes
  const handleNumberChange = (section: string, key: string, value: string, min = 0, max = 999) => {
    const numValue = parseInt(value);
    if (!isNaN(numValue) && numValue >= min && numValue <= max) {
      updateSetting(section, key, numValue);
    }
  };

  const tabs = [
    { id: 'scheduling', name: 'Scheduling Rules', icon: CalendarIcon },
    { id: 'policies', name: 'Booking Policies', icon: ShieldCheckIcon },
    { id: 'restrictions', name: 'Time & Capacity', icon: ClockIcon },
    { id: 'payments', name: 'Payment Settings', icon: CurrencyDollarIcon },
    { id: 'automation', name: 'Automation', icon: Cog6ToothIcon },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <AdjustmentsHorizontalIcon className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Advanced Booking Settings</h3>
            <p className="text-sm text-gray-600">Configure comprehensive booking rules, policies, and automation</p>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        {activeTab === 'scheduling' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <CalendarIcon className="h-5 w-5 mr-2 text-blue-600" />
                Advance Booking Controls
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Advance Booking Limit (days)
                    <button
                      onMouseEnter={() => setShowTooltip('advance_limit')}
                      onMouseLeave={() => setShowTooltip(null)}
                      className="ml-1 text-gray-400 hover:text-gray-600"
                    >
                      <InformationCircleIcon className="h-4 w-4" />
                    </button>
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="1"
                      max="365"
                      value={settings.booking_settings?.advance_booking_limit || 30}
                      onChange={(e) => handleNumberChange('booking_settings', 'advance_booking_limit', e.target.value, 1, 365)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                      placeholder="30"
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                      <span className="text-gray-500 text-sm">days</span>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-gray-500">How far in advance customers can book appointments</p>
                  {showTooltip === 'advance_limit' && (
                    <div className="absolute z-10 mt-2 p-3 bg-gray-900 text-white text-sm rounded-lg shadow-lg">
                      Controls booking window. Shorter periods create urgency, longer periods provide flexibility.
                    </div>
                  )}
                </div>

                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Minimum Notice (hours)
                    <button
                      onMouseEnter={() => setShowTooltip('min_notice')}
                      onMouseLeave={() => setShowTooltip(null)}
                      className="ml-1 text-gray-400 hover:text-gray-600"
                    >
                      <InformationCircleIcon className="h-4 w-4" />
                    </button>
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      max="72"
                      value={settings.booking_settings?.minimum_notice || 2}
                      onChange={(e) => handleNumberChange('booking_settings', 'minimum_notice', e.target.value, 0, 72)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                      placeholder="2"
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                      <span className="text-gray-500 text-sm">hours</span>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-gray-500">Minimum time required before booking appointment</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <ClockIcon className="h-5 w-5 mr-2 text-green-600" />
                Time Management
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Buffer Time (minutes)</label>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      max="120"
                      value={settings.booking_settings?.buffer_time || 15}
                      onChange={(e) => handleNumberChange('booking_settings', 'buffer_time', e.target.value, 0, 120)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                      <span className="text-gray-500 text-sm">min</span>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-gray-500">Time between appointments for setup/cleanup</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Break Duration (minutes)</label>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      max="240"
                      value={settings.booking_settings?.break_duration || 60}
                      onChange={(e) => handleNumberChange('booking_settings', 'break_duration', e.target.value, 0, 240)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                      <span className="text-gray-500 text-sm">min</span>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-gray-500">Automatic break time during long booking days</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Time Slots (minutes)</label>
                  <select
                    value={settings.booking_settings?.time_slot_duration || 30}
                    onChange={(e) => updateSetting('booking_settings', 'time_slot_duration', parseInt(e.target.value))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                  >
                    <option value={15}>15 minutes</option>
                    <option value={30}>30 minutes</option>
                    <option value={45}>45 minutes</option>
                    <option value={60}>1 hour</option>
                    <option value={90}>90 minutes</option>
                    <option value={120}>2 hours</option>
                  </select>
                  <p className="mt-2 text-sm text-gray-500">Default appointment duration</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'policies' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <ShieldCheckIcon className="h-5 w-5 mr-2 text-purple-600" />
                Booking Policies
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Same Day Bookings */}
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <CalendarIcon className="h-4 w-4 text-blue-600" />
                      </div>
                      <div>
                        <h5 className="font-medium text-gray-900">Same-Day Bookings</h5>
                        <p className="text-sm text-gray-600">Allow customers to book today</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.booking_settings?.same_day_booking || false}
                        onChange={(e) => updateSetting('booking_settings', 'same_day_booking', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                  <button
                    onClick={() => changeActiveSection('general')}
                    className="w-full px-3 py-2 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                  >
                    Configure Business Hours
                  </button>
                </div>

                {/* Require Confirmation */}
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <CheckCircleIcon className="h-4 w-4 text-green-600" />
                      </div>
                      <div>
                        <h5 className="font-medium text-gray-900">Manual Confirmation</h5>
                        <p className="text-sm text-gray-600">Approve bookings manually</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.booking_settings?.require_confirmation || false}
                        onChange={(e) => updateSetting('booking_settings', 'require_confirmation', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                    </label>
                  </div>
                  <button
                    onClick={() => changeActiveSection('notifications')}
                    className="w-full px-3 py-2 text-sm bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors"
                  >
                    Configure Notifications
                  </button>
                </div>

                {/* Allow Cancellations */}
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-red-100 rounded-lg">
                        <XMarkIcon className="h-4 w-4 text-red-600" />
                      </div>
                      <div>
                        <h5 className="font-medium text-gray-900">Customer Cancellations</h5>
                        <p className="text-sm text-gray-600">Let customers cancel bookings</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.booking_settings?.allow_cancellations || true}
                        onChange={(e) => updateSetting('booking_settings', 'allow_cancellations', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                    </label>
                  </div>
                  {settings.booking_settings?.allow_cancellations && (
                    <div className="mb-3">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Cancellation Notice (hours)</label>
                      <div className="relative">
                        <input
                          type="number"
                          min="0"
                          max="168"
                          value={settings.booking_settings?.cancellation_notice || 24}
                          onChange={(e) => handleNumberChange('booking_settings', 'cancellation_notice', e.target.value, 0, 168)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 text-gray-900"
                        />
                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                          <span className="text-gray-500 text-sm">hrs</span>
                        </div>
                      </div>
                    </div>
                  )}
                  <button
                    onClick={() => changeActiveSection('notifications')}
                    className="w-full px-3 py-2 text-sm bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                  >
                    Configure Cancellation Rules
                  </button>
                </div>

                {/* Waitlist */}
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-yellow-100 rounded-lg">
                        <UserGroupIcon className="h-4 w-4 text-yellow-600" />
                      </div>
                      <div>
                        <h5 className="font-medium text-gray-900">Waitlist System</h5>
                        <p className="text-sm text-gray-600">Enable booking waitlist</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.booking_settings?.enable_waitlist || false}
                        onChange={(e) => updateSetting('booking_settings', 'enable_waitlist', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-yellow-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-yellow-600"></div>
                    </label>
                  </div>
                  <p className="text-sm text-gray-600">Automatically notify customers when slots become available</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'restrictions' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <UserGroupIcon className="h-5 w-5 mr-2 text-indigo-600" />
                Capacity Management
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Max Bookings Per Day</label>
                  <div className="relative">
                    <input
                      type="number"
                      min="1"
                      max="100"
                      value={settings.booking_settings?.max_bookings_per_day || 20}
                      onChange={(e) => handleNumberChange('booking_settings', 'max_bookings_per_day', e.target.value, 1, 100)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                      <span className="text-gray-500 text-sm">max</span>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-gray-500">Daily appointment limit</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Max Bookings Per Hour</label>
                  <div className="relative">
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={settings.booking_settings?.max_bookings_per_hour || 2}
                      onChange={(e) => handleNumberChange('booking_settings', 'max_bookings_per_hour', e.target.value, 1, 10)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                      <span className="text-gray-500 text-sm">/hr</span>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-gray-500">Hourly booking limit</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Concurrent Bookings</label>
                  <div className="relative">
                    <input
                      type="number"
                      min="1"
                      max="5"
                      value={settings.booking_settings?.concurrent_bookings || 1}
                      onChange={(e) => handleNumberChange('booking_settings', 'concurrent_bookings', e.target.value, 1, 5)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                      <span className="text-gray-500 text-sm">same time</span>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-gray-500">Simultaneous appointments</p>
                </div>
              </div>

              {/* Advanced Capacity Settings */}
              <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h5 className="font-medium text-blue-900 mb-4 flex items-center">
                  <AdjustmentsHorizontalIcon className="h-4 w-4 mr-2" />
                  Advanced Capacity Settings
                </h5>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Max Bookings Per Week</label>
                    <div className="relative">
                      <input
                        type="number"
                        min="1"
                        max="500"
                        value={settings.booking_settings?.max_bookings_per_week || 100}
                        onChange={(e) => handleNumberChange('booking_settings', 'max_bookings_per_week', e.target.value, 1, 500)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                      />
                    </div>
                    <p className="mt-1 text-xs text-gray-500">Weekly appointment limit</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Max Bookings Per Month</label>
                    <div className="relative">
                      <input
                        type="number"
                        min="1"
                        max="2000"
                        value={settings.booking_settings?.max_bookings_per_month || 400}
                        onChange={(e) => handleNumberChange('booking_settings', 'max_bookings_per_month', e.target.value, 1, 2000)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                      />
                    </div>
                    <p className="mt-1 text-xs text-gray-500">Monthly appointment limit</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Service Capacity Override</label>
                    <div className="space-y-2">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={settings.booking_settings?.enable_service_capacity_override || false}
                          onChange={(e) => updateSetting('booking_settings', 'enable_service_capacity_override', e.target.checked)}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <span className="ml-2 text-sm text-gray-700">Allow different capacity per service</span>
                      </label>
                    </div>
                    <p className="mt-1 text-xs text-gray-500">Set individual limits for each service</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Peak Hours Capacity</label>
                    <div className="space-y-2">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={settings.booking_settings?.enable_peak_capacity || false}
                          onChange={(e) => updateSetting('booking_settings', 'enable_peak_capacity', e.target.checked)}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <span className="ml-2 text-sm text-gray-700">Different capacity during peak hours</span>
                      </label>
                    </div>
                    <p className="mt-1 text-xs text-gray-500">Reduce capacity during busy periods</p>
                  </div>
                </div>

                {settings.booking_settings?.enable_peak_capacity && (
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Peak Hours Capacity Reduction (%)</label>
                      <div className="relative">
                        <input
                          type="number"
                          min="0"
                          max="50"
                          value={settings.booking_settings?.peak_capacity_reduction || 20}
                          onChange={(e) => handleNumberChange('booking_settings', 'peak_capacity_reduction', e.target.value, 0, 50)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                        />
                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                          <span className="text-gray-500 text-sm">%</span>
                        </div>
                      </div>
                      <p className="mt-1 text-xs text-gray-500">Reduce capacity during peak hours</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Peak Hours (24h format)</label>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="time"
                          value={settings.booking_settings?.peak_start_time || '09:00'}
                          onChange={(e) => updateSetting('booking_settings', 'peak_start_time', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                        />
                        <input
                          type="time"
                          value={settings.booking_settings?.peak_end_time || '17:00'}
                          onChange={(e) => updateSetting('booking_settings', 'peak_end_time', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                        />
                      </div>
                      <p className="mt-1 text-xs text-gray-500">Start and end times for peak hours</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Capacity Alerts */}
              <div className="mt-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                <h5 className="font-medium text-yellow-900 mb-4 flex items-center">
                  <ExclamationTriangleIcon className="h-4 w-4 mr-2" />
                  Capacity Alerts & Notifications
                </h5>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.booking_settings?.enable_capacity_alerts || false}
                        onChange={(e) => updateSetting('booking_settings', 'enable_capacity_alerts', e.target.checked)}
                        className="h-4 w-4 text-yellow-600 focus:ring-yellow-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm text-yellow-800">Enable capacity alerts</span>
                    </label>
                    <p className="mt-1 text-xs text-yellow-700">Get notified when approaching capacity limits</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-yellow-800 mb-1">Alert Threshold (%)</label>
                    <div className="relative">
                      <input
                        type="number"
                        min="50"
                        max="95"
                        value={settings.booking_settings?.capacity_alert_threshold || 80}
                        onChange={(e) => handleNumberChange('booking_settings', 'capacity_alert_threshold', e.target.value, 50, 95)}
                        className="w-full px-3 py-2 border border-yellow-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500 text-yellow-900"
                      />
                      <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                        <span className="text-yellow-500 text-sm">%</span>
                      </div>
                    </div>
                    <p className="mt-1 text-xs text-yellow-700">Alert when capacity reaches this percentage</p>
                  </div>
                </div>
              </div>

              {/* Peak Hours Pricing */}
              <div className="mt-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                <h5 className="font-medium text-yellow-900 mb-4 flex items-center">
                  <ExclamationTriangleIcon className="h-4 w-4 mr-2" />
                  Peak Hours Pricing
                </h5>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="flex items-center cursor-pointer mb-3">
                      <input
                        type="checkbox"
                        checked={settings.booking_settings?.enable_peak_pricing || false}
                        onChange={(e) => updateSetting('booking_settings', 'enable_peak_pricing', e.target.checked)}
                        className="h-4 w-4 text-yellow-600 focus:ring-yellow-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm text-yellow-800">Enable peak hours pricing</span>
                    </label>
                    <p className="text-xs text-yellow-700">Automatically adjust prices during busy periods</p>
                  </div>

                  {settings.booking_settings?.enable_peak_pricing && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-yellow-800 mb-2">Peak Hours (24h format)</label>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="time"
                            value={settings.booking_settings?.peak_start_time || '09:00'}
                            onChange={(e) => updateSetting('booking_settings', 'peak_start_time', e.target.value)}
                            className="w-full px-3 py-2 border border-yellow-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500 text-yellow-900"
                          />
                          <input
                            type="time"
                            value={settings.booking_settings?.peak_end_time || '17:00'}
                            onChange={(e) => updateSetting('booking_settings', 'peak_end_time', e.target.value)}
                            className="w-full px-3 py-2 border border-yellow-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500 text-yellow-900"
                          />
                        </div>
                        <p className="mt-1 text-xs text-yellow-700">Start and end times for peak hours</p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-yellow-800 mb-2">Peak Days</label>
                        <div className="space-y-2">
                          {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day, index) => (
                            <label key={day} className="flex items-center">
                              <input
                                type="checkbox"
                                checked={settings.booking_settings?.peak_days?.includes(index) || false}
                                onChange={(e) => {
                                  const currentDays = settings.booking_settings?.peak_days || [];
                                  const newDays = e.target.checked 
                                    ? [...currentDays, index]
                                    : currentDays.filter((d: number) => d !== index);
                                  updateSetting('booking_settings', 'peak_days', newDays);
                                }}
                                className="h-4 w-4 text-yellow-600 focus:ring-yellow-500 border-gray-300 rounded"
                              />
                              <span className="ml-2 text-sm text-yellow-800">{day}</span>
                            </label>
                          ))}
                        </div>
                        <p className="mt-1 text-xs text-yellow-700">Select days that are considered peak days</p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-yellow-800 mb-2">Peak Pricing Type</label>
                        <select
                          value={settings.booking_settings?.peak_pricing_type || 'multiplier'}
                          onChange={(e) => updateSetting('booking_settings', 'peak_pricing_type', e.target.value)}
                          className="w-full px-3 py-2 border border-yellow-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500 text-yellow-900"
                        >
                          <option value="multiplier">Percentage Multiplier</option>
                          <option value="fixed">Fixed Amount</option>
                          <option value="custom">Custom Pricing Rules</option>
                        </select>
                      </div>

                      {settings.booking_settings?.peak_pricing_type === 'multiplier' && (
                        <div>
                          <label className="block text-sm font-medium text-yellow-800 mb-2">Peak Price Multiplier</label>
                          <div className="grid grid-cols-2 gap-2">
                            <select
                              value={settings.booking_settings?.peak_multiplier || 1.5}
                              onChange={(e) => updateSetting('booking_settings', 'peak_multiplier', parseFloat(e.target.value))}
                              className="w-full px-3 py-2 border border-yellow-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500 text-yellow-900"
                            >
                              <option value={1.1}>1.1x (10% increase)</option>
                              <option value={1.25}>1.25x (25% increase)</option>
                              <option value={1.5}>1.5x (50% increase)</option>
                              <option value={1.75}>1.75x (75% increase)</option>
                              <option value={2}>2x (100% increase)</option>
                              <option value={2.5}>2.5x (150% increase)</option>
                            </select>
                            <input
                              type="number"
                              min="1"
                              max="5"
                              step="0.1"
                              value={settings.booking_settings?.peak_multiplier || 1.5}
                              onChange={(e) => updateSetting('booking_settings', 'peak_multiplier', parseFloat(e.target.value))}
                              className="w-full px-3 py-2 border border-yellow-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500 text-yellow-900"
                              placeholder="Custom multiplier"
                            />
                          </div>
                          <p className="mt-1 text-xs text-yellow-700">Multiply base price by this amount during peak hours</p>
                        </div>
                      )}

                      {settings.booking_settings?.peak_pricing_type === 'fixed' && (
                        <div>
                          <label className="block text-sm font-medium text-yellow-800 mb-2">Peak Price Addition</label>
                          <div className="relative">
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={settings.booking_settings?.peak_fixed_addition || 0}
                              onChange={(e) => updateSetting('booking_settings', 'peak_fixed_addition', parseFloat(e.target.value))}
                              className="w-full px-3 py-2 pl-8 border border-yellow-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500 text-yellow-900"
                              placeholder="0.00"
                            />
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
                              <span className="text-yellow-500 text-sm">$</span>
                            </div>
                          </div>
                          <p className="mt-1 text-xs text-yellow-700">Add this fixed amount to base price during peak hours</p>
                        </div>
                      )}

                      <div className="md:col-span-2">
                        <label className="flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={settings.booking_settings?.peak_show_pricing_breakdown || true}
                            onChange={(e) => updateSetting('booking_settings', 'peak_show_pricing_breakdown', e.target.checked)}
                            className="h-4 w-4 text-yellow-600 focus:ring-yellow-500 border-gray-300 rounded"
                          />
                          <span className="ml-2 text-sm text-yellow-800">Show pricing breakdown to customers</span>
                        </label>
                        <p className="mt-1 text-xs text-yellow-700">Display base price + peak surcharge separately</p>
                      </div>

                      <div className="md:col-span-2">
                        <label className="flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={settings.booking_settings?.peak_require_confirmation || false}
                            onChange={(e) => updateSetting('booking_settings', 'peak_require_confirmation', e.target.checked)}
                            className="h-4 w-4 text-yellow-600 focus:ring-yellow-500 border-gray-300 rounded"
                          />
                          <span className="ml-2 text-sm text-yellow-800">Require confirmation for peak pricing</span>
                        </label>
                        <p className="mt-1 text-xs text-yellow-700">Customers must confirm they understand peak pricing</p>
                      </div>
                    </>
                  )}
                </div>

                {/* Peak Pricing Preview */}
                {settings.booking_settings?.enable_peak_pricing && (
                  <div className="mt-6 p-4 bg-yellow-100 rounded-lg border border-yellow-300">
                    <h6 className="font-medium text-yellow-900 mb-3">Peak Pricing Preview</h6>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-yellow-800 font-medium">Base Service Price: $50.00</p>
                        {settings.booking_settings?.peak_pricing_type === 'multiplier' && (
                          <p className="text-yellow-700">
                            Peak Price: ${(50 * (settings.booking_settings?.peak_multiplier || 1.5)).toFixed(2)}
                            <span className="text-yellow-600"> (+{Math.round(((settings.booking_settings?.peak_multiplier || 1.5) - 1) * 100)}%)</span>
                          </p>
                        )}
                        {settings.booking_settings?.peak_pricing_type === 'fixed' && (
                          <p className="text-yellow-700">
                            Peak Price: ${(50 + (settings.booking_settings?.peak_fixed_addition || 0)).toFixed(2)}
                            <span className="text-yellow-600"> (+${(settings.booking_settings?.peak_fixed_addition || 0).toFixed(2)})</span>
                          </p>
                        )}
                      </div>
                      <div>
                        <p className="text-yellow-800 font-medium">Peak Hours:</p>
                        <p className="text-yellow-700">
                          {settings.booking_settings?.peak_start_time || '09:00'} - {settings.booking_settings?.peak_end_time || '17:00'}
                        </p>
                      </div>
                      <div>
                        <p className="text-yellow-800 font-medium">Peak Days:</p>
                        <p className="text-yellow-700">
                          {settings.booking_settings?.peak_days?.length > 0 
                            ? settings.booking_settings.peak_days.map((day: number) => ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][day]).join(', ')
                            : 'None selected'
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Waitlist System */}
              <div className="mt-6 p-4 bg-purple-50 rounded-lg border border-purple-200">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <UserGroupIcon className="h-4 w-4 text-purple-600" />
                    </div>
                    <div>
                      <h5 className="font-medium text-gray-900">Waitlist System</h5>
                      <p className="text-sm text-gray-600">Allow customers to join a waitlist when fully booked</p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.booking_settings?.waitlist_enabled || false}
                      onChange={(e) => updateSetting('booking_settings', 'waitlist_enabled', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                  </label>
                </div>
                
                {settings.booking_settings?.waitlist_enabled && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Max Waitlist Size</label>
                      <div className="relative">
                        <input
                          type="number"
                          min="5"
                          max="200"
                          value={settings.booking_settings?.max_waitlist_size || 50}
                          onChange={(e) => handleNumberChange('booking_settings', 'max_waitlist_size', e.target.value, 5, 200)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900"
                        />
                      </div>
                      <p className="mt-1 text-xs text-gray-500">Maximum customers on waitlist</p>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Notification Expiry (Hours)</label>
                      <div className="relative">
                        <input
                          type="number"
                          min="1"
                          max="168"
                          value={settings.booking_settings?.waitlist_notification_expiry || 24}
                          onChange={(e) => handleNumberChange('booking_settings', 'waitlist_notification_expiry', e.target.value, 1, 168)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900"
                        />
                      </div>
                      <p className="mt-1 text-xs text-gray-500">How long to wait for customer response</p>
                    </div>
                    
                    <div className="md:col-span-2">
                      <div className="space-y-2">
                        <label className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={settings.booking_settings?.waitlist_allow_preferred_times || true}
                            onChange={(e) => updateSetting('booking_settings', 'waitlist_allow_preferred_times', e.target.checked)}
                            className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                          />
                          <span className="text-sm text-gray-700">Allow customers to specify preferred times</span>
                        </label>
                        
                        <label className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={settings.booking_settings?.waitlist_notify_on_cancellation || true}
                            onChange={(e) => updateSetting('booking_settings', 'waitlist_notify_on_cancellation', e.target.checked)}
                            className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                          />
                          <span className="text-sm text-gray-700">Automatically notify waitlist when bookings are cancelled</span>
                        </label>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'payments' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <CurrencyDollarIcon className="h-5 w-5 mr-2 text-green-600" />
                Payment & Deposit Settings
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Deposit Settings */}
                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <CurrencyDollarIcon className="h-4 w-4 text-green-600" />
                      </div>
                      <div>
                        <h5 className="font-medium text-green-900">Require Deposit</h5>
                        <p className="text-sm text-green-700">Secure bookings with upfront payment</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.booking_settings?.deposit_required || false}
                        onChange={(e) => updateSetting('booking_settings', 'deposit_required', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                    </label>
                  </div>

                  {settings.booking_settings?.deposit_required && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-green-800 mb-1">Deposit Type</label>
                        <select
                          value={settings.booking_settings?.deposit_type || 'percentage'}
                          onChange={(e) => updateSetting('booking_settings', 'deposit_type', e.target.value)}
                          className="w-full px-3 py-2 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-green-900"
                        >
                          <option value="percentage">Percentage</option>
                          <option value="fixed">Fixed Amount</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-green-800 mb-1">
                          {settings.booking_settings?.deposit_type === 'fixed' ? 'Deposit Amount ($)' : 'Deposit Percentage (%)'}
                        </label>
                        <input
                          type="number"
                          min={settings.booking_settings?.deposit_type === 'fixed' ? "1" : "1"}
                          max={settings.booking_settings?.deposit_type === 'fixed' ? "1000" : "100"}
                          value={settings.booking_settings?.deposit_amount || (settings.booking_settings?.deposit_type === 'fixed' ? 50 : 25)}
                          onChange={(e) => updateSetting('booking_settings', 'deposit_amount', parseInt(e.target.value))}
                          className="w-full px-3 py-2 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-green-900"
                        />
                      </div>
                    </div>
                  )}

                  <button
                    onClick={() => changeActiveSection('billing')}
                    className="w-full mt-3 px-3 py-2 text-sm bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors"
                  >
                    Configure Payment Methods
                  </button>
                </div>

                {/* Late Fee Settings */}
                <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-red-100 rounded-lg">
                        <ExclamationTriangleIcon className="h-4 w-4 text-red-600" />
                      </div>
                      <div>
                        <h5 className="font-medium text-red-900">Late Cancellation Fee</h5>
                        <p className="text-sm text-red-700">Charge for last-minute cancellations</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.booking_settings?.late_cancellation_fee || false}
                        onChange={(e) => updateSetting('booking_settings', 'late_cancellation_fee', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                    </label>
                  </div>

                  {settings.booking_settings?.late_cancellation_fee && (
                    <div>
                      <label className="block text-sm font-medium text-red-800 mb-1">Fee Amount ($)</label>
                      <input
                        type="number"
                        min="1"
                        max="500"
                        value={settings.booking_settings?.cancellation_fee_amount || 25}
                        onChange={(e) => updateSetting('booking_settings', 'cancellation_fee_amount', parseInt(e.target.value))}
                        className="w-full px-3 py-2 border border-red-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-red-900"
                      />
                    </div>
                  )}

                  <p className="text-sm text-red-600 mt-2">Applied when cancellation is within notice period</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'automation' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <Cog6ToothIcon className="h-5 w-5 mr-2 text-purple-600" />
                Automation & Smart Features
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Auto-confirmation */}
                <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <CheckCircleIcon className="h-4 w-4 text-purple-600" />
                      </div>
                      <div>
                        <h5 className="font-medium text-purple-900">Auto-Confirmation</h5>
                        <p className="text-sm text-purple-700">Automatically confirm bookings</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.booking_settings?.auto_confirmation || true}
                        onChange={(e) => updateSetting('booking_settings', 'auto_confirmation', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 w-5 after:transition-all peer-checked:bg-purple-600"></div>
                    </label>
                  </div>
                  <p className="text-sm text-purple-600">Instantly confirm bookings without manual review</p>
                </div>

                {/* Smart Scheduling */}
                <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-200">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-indigo-100 rounded-lg">
                        <ChartBarIcon className="h-4 w-4 text-indigo-600" />
                      </div>
                      <div>
                        <h5 className="font-medium text-indigo-900">Smart Scheduling</h5>
                        <p className="text-sm text-indigo-700">AI-powered optimal scheduling</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.booking_settings?.smart_scheduling || false}
                        onChange={(e) => updateSetting('booking_settings', 'smart_scheduling', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>
                  <p className="text-sm text-indigo-600">Suggest optimal time slots based on patterns</p>
                </div>

                {/* Reminder Automation */}
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <BellIcon className="h-4 w-4 text-blue-600" />
                      </div>
                      <div>
                        <h5 className="font-medium text-blue-900">Auto Reminders</h5>
                        <p className="text-sm text-blue-700">Automated customer reminders</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.booking_settings?.auto_reminders || true}
                        onChange={(e) => updateSetting('booking_settings', 'auto_reminders', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>

                  {settings.booking_settings?.auto_reminders && (
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={settings.booking_settings?.reminder_24h || true}
                          onChange={(e) => updateSetting('booking_settings', 'reminder_24h', e.target.checked)}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <span className="text-sm text-blue-800">24 hours before</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={settings.booking_settings?.reminder_2h || true}
                          onChange={(e) => updateSetting('booking_settings', 'reminder_2h', e.target.checked)}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <span className="text-sm text-blue-800">2 hours before</span>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={() => changeActiveSection('notifications')}
                    className="w-full mt-3 px-3 py-2 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                  >
                    Configure Reminder Messages
                  </button>
                </div>

                {/* Follow-up Automation */}
                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <ChatBubbleLeftRightIcon className="h-4 w-4 text-green-600" />
                      </div>
                      <div>
                        <h5 className="font-medium text-green-900">Follow-up Messages</h5>
                        <p className="text-sm text-green-700">Post-appointment follow-up</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.booking_settings?.auto_followup || false}
                        onChange={(e) => updateSetting('booking_settings', 'auto_followup', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                    </label>
                  </div>
                  <p className="text-sm text-green-600">Request feedback and encourage rebooking</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 