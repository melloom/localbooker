import React from 'react';

interface BusinessHoursProps {
  businessData: any;
  currentTemplate: string;
  templateStyles: any;
  customColors: {
    primary: string;
    secondary: string;
    accent: string;
  };
}

export const BusinessHours: React.FC<BusinessHoursProps> = ({
  businessData,
  currentTemplate,
  templateStyles,
  customColors
}) => {
  if (!businessData?.page_show_hours || !businessData?.settings?.business_hours) {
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
                      {hours.open} - {hours.close}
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

        {/* Additional Hours Info */}
        {businessData?.settings?.general?.holidays_closures && (
          <div className="mt-8 p-6 bg-gray-50 rounded-xl border border-gray-200">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
              <svg className="w-5 h-5 text-amber-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 2v20l4-2 4 2V2M6 2h12M6 2H4a2 2 0 00-2 2v16a2 2 0 002 2h2M18 2h2a2 2 0 012 2v16a2 2 0 01-2 2h-2" />
              </svg>
              Holidays & Closures
            </h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              {businessData.settings.general.holidays_closures}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}; 