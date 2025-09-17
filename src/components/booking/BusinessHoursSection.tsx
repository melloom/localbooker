'use client';

import React from 'react';

interface BusinessHoursSectionProps {
  businessData: any;
  currentTemplate: string;
  customColors: {
    primary: string;
    secondary: string;
    accent: string;
  };
  templateStyles: any;
}

export default function BusinessHoursSection({ 
  businessData, 
  currentTemplate, 
  customColors, 
  templateStyles 
}: BusinessHoursSectionProps) {
  // Function to format time from 24-hour to 12-hour format
  const formatTime = (time: string) => {
    if (!time) return '';
    
    try {
      // Parse the time string (e.g., "09:00" or "17:00")
      const [hours, minutes] = time.split(':').map(Number);
      const date = new Date();
      date.setHours(hours, minutes);
      
      // Format to 12-hour time with AM/PM
      return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
    } catch (error) {
      // Fallback to original time if parsing fails
      return time;
    }
  };

  if (!businessData?.page_show_hours) {
    return null;
  }

  return (
    <div className="mt-16">
      <div className={`${currentTemplate === 'modern' 
        ? `${templateStyles.modernCard} ${templateStyles.modernShadow} ${templateStyles.modernBorder}` 
        : `${templateStyles.elegantCard} ${templateStyles.elegantShadow} ${templateStyles.elegantBorder}`
      } rounded-2xl p-8`}>
        
        {/* Section Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center mr-3 ${
              currentTemplate === 'modern' 
                ? 'bg-gradient-to-r from-green-500 to-emerald-600' 
                : 'bg-gradient-to-r from-amber-400 to-orange-500'
            }`}>
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className={`${currentTemplate === 'modern' ? 'text-3xl' : 'text-2xl'} font-bold`} style={{ color: customColors.primary }}>
              Business Hours
            </h2>
          </div>
          <p className={`${currentTemplate === 'modern' ? 'text-lg' : 'text-base'} text-gray-600`}>
            When we're available to serve you
          </p>
        </div>

        {/* Business Hours Grid */}
        {businessData?.settings?.business_hours && Object.keys(businessData.settings.business_hours).length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(businessData.settings.business_hours).map(([day, hours]: [string, any]) => {
              const dayName = day.charAt(0).toUpperCase() + day.slice(1);
              const isClosed = hours.closed;
              const isToday = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase() === day;
              
              return (
                <div
                  key={day}
                  className={`p-4 rounded-xl border-2 transition-all duration-300 ${
                    isToday 
                      ? 'border-blue-500 bg-blue-50 shadow-lg scale-105' 
                      : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className={`font-semibold ${isToday ? 'text-blue-700' : 'text-gray-900'}`}>
                      {dayName}
                      {isToday && (
                        <span className="ml-2 px-2 py-1 text-xs bg-blue-500 text-white rounded-full">
                          Today
                        </span>
                      )}
                    </h3>
                    <div className={`w-3 h-3 rounded-full ${isClosed ? 'bg-red-400' : 'bg-green-400'}`}></div>
                  </div>
                  
                  {isClosed ? (
                    <p className="text-red-600 font-medium">Closed</p>
                  ) : (
                    <div className="space-y-1">
                      <p className="text-gray-700 font-medium">
                        {formatTime(hours.open)} - {formatTime(hours.close)}
                      </p>
                      <p className="text-sm text-gray-500">
                        {hours.open && hours.close ? 'Open' : 'Hours not set'}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Business Hours Not Set</h3>
            <p className="text-gray-600">Please configure your business hours in the dashboard settings.</p>
            
            {/* Show default hours as fallback */}
            <div className="mt-6">
              <h4 className="font-medium text-gray-900 mb-3">Typical Business Hours</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-md mx-auto">
                <div className="flex justify-between p-2 bg-gray-50 rounded">
                  <span className="text-gray-700">Monday - Friday</span>
                  <span className="text-gray-900 font-medium">9:00 AM - 5:00 PM</span>
                </div>
                <div className="flex justify-between p-2 bg-gray-50 rounded">
                  <span className="text-gray-700">Saturday</span>
                  <span className="text-gray-900 font-medium">9:00 AM - 5:00 PM</span>
                </div>
                <div className="flex justify-between p-2 bg-gray-50 rounded">
                  <span className="text-gray-700">Sunday</span>
                  <span className="text-gray-900 font-medium text-red-600">Closed</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Additional Hours Info */}
        {businessData?.settings?.general?.holidays_closures && (
          <div className="mt-8 p-6 bg-gray-50 rounded-xl border border-gray-200">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
              <svg className="w-5 h-5 text-amber-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Special Hours & Closures
            </h3>
            <div className="text-sm text-gray-700 whitespace-pre-line">
              {businessData.settings.general.holidays_closures}
            </div>
          </div>
        )}

        {/* Quick Contact for Hours Questions */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600 mb-3">
            Questions about our hours? Need to schedule outside regular times?
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            {businessData?.phone && (
              <a
                href={`tel:${businessData.phone}`}
                className="inline-flex items-center px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                Call Us
              </a>
            )}
            {businessData?.email && (
              <a
                href={`mailto:${businessData.email}`}
                className="inline-flex items-center px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                Email Us
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}