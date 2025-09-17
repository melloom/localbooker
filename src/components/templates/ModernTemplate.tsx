import React from 'react';

interface ModernTemplateProps {
  businessData: any;
  services: any[];
  customColors: {
    primary: string;
    secondary: string;
    accent: string;
  };
  templateStyles: any;
}

export const ModernTemplate: React.FC<ModernTemplateProps> = ({
  businessData,
  services,
  customColors,
  templateStyles
}) => {
  return (
    <>
      {/* Stats Cards Row */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-white/90 to-white/70 backdrop-blur-lg rounded-2xl p-6 shadow-2xl border border-white/20">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{services.length}</p>
              <p className="text-sm text-gray-600">Services Available</p>
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-white/90 to-white/70 backdrop-blur-lg rounded-2xl p-6 shadow-2xl border border-white/20">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">24/7</p>
              <p className="text-sm text-gray-600">Online Booking</p>
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-white/90 to-white/70 backdrop-blur-lg rounded-2xl p-6 shadow-2xl border border-white/20">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-600 rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">100%</p>
              <p className="text-sm text-gray-600">Satisfaction</p>
            </div>
          </div>
        </div>
      </div>

      {/* Why Choose Us Card - Only show if toggle is enabled */}
      {businessData?.page_show_why_choose_us && (
        <div className="relative overflow-hidden bg-gradient-to-br from-white/95 to-white/80 backdrop-blur-lg rounded-3xl p-8 shadow-2xl border border-white/20 hover:shadow-3xl transition-all duration-500 transform hover:scale-[1.02] mb-16">
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-5">
            <div className="absolute inset-0" style={{
              backgroundImage: `radial-gradient(circle at 25% 25%, #10b981 2px, transparent 2px)`,
              backgroundSize: '30px 30px'
            }}></div>
          </div>
          
          {/* Enhanced Header */}
          <div className="relative text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl animate-pulse">
              <span className="text-3xl">✨</span>
            </div>
            <h3 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600 bg-clip-text text-transparent mb-2">
              Why Choose Us
            </h3>
            <p className="text-lg text-gray-600 font-medium">Your unique advantages that set us apart</p>
            <div className="w-24 h-1 bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500 mx-auto mt-3 rounded-full"></div>
          </div>

          {/* Enhanced Benefits Grid */}
          <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6">
            {businessData?.settings?.why_choose_us_icon1 && businessData?.settings?.why_choose_us_title1 ? (
              <div className="group relative overflow-hidden bg-gradient-to-br from-emerald-50 to-green-50 rounded-2xl border-2 border-emerald-100 hover:border-emerald-300 transition-all duration-500 hover:shadow-xl transform hover:-translate-y-1">
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-green-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative p-6 text-center">
                  <div className="w-16 h-16 bg-gradient-to-r from-emerald-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <span className="text-2xl">{String(businessData.settings.why_choose_us_icon1 || '💎')}</span>
                  </div>
                  <h4 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-emerald-700 transition-colors duration-300">
                    {String(businessData.settings.why_choose_us_title1 || 'Professional Service')}
                  </h4>
                  <p className="text-gray-600 leading-relaxed">
                    {String(businessData.settings.why_choose_us_desc1 || '') || 'Top-tier quality guaranteed with every service'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="group relative overflow-hidden bg-gradient-to-br from-emerald-50 to-green-50 rounded-2xl border-2 border-emerald-100 hover:border-emerald-300 transition-all duration-500 hover:shadow-xl transform hover:-translate-y-1">
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-green-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative p-6 text-center">
                  <div className="w-16 h-16 bg-gradient-to-r from-emerald-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <span className="text-2xl">💎</span>
                  </div>
                  <h4 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-emerald-700 transition-colors duration-300">
                    Professional Service
                  </h4>
                  <p className="text-gray-600 leading-relaxed">
                    Top-tier quality guaranteed with every service
                  </p>
                </div>
              </div>
            )}

            {businessData?.settings?.why_choose_us_icon2 && businessData?.settings?.why_choose_us_title2 ? (
              <div className="group relative overflow-hidden bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl border-2 border-blue-100 hover:border-blue-300 transition-all duration-500 hover:shadow-xl transform hover:-translate-y-1">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative p-6 text-center">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <span className="text-2xl">{String(businessData.settings.why_choose_us_icon2 || '🚀')}</span>
                  </div>
                  <h4 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-700 transition-colors duration-300">
                    {String(businessData.settings.why_choose_us_title2 || 'Fast & Reliable')}
                  </h4>
                  <p className="text-gray-600 leading-relaxed">
                    {String(businessData.settings.why_choose_us_desc2 || '') || 'Quick turnaround times you can count on'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="group relative overflow-hidden bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl border-2 border-blue-100 hover:border-blue-300 transition-all duration-500 hover:shadow-xl transform hover:-translate-y-1">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative p-6 text-center">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <span className="text-2xl">🚀</span>
                  </div>
                  <h4 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-700 transition-colors duration-300">
                    Fast & Reliable
                  </h4>
                  <p className="text-gray-600 leading-relaxed">
                    Quick turnaround times you can count on
                  </p>
                </div>
              </div>
            )}

            {businessData?.settings?.why_choose_us_icon3 && businessData?.settings?.why_choose_us_title3 ? (
              <div className="group relative overflow-hidden bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl border-2 border-purple-100 hover:border-purple-300 transition-all duration-500 hover:shadow-xl transform hover:-translate-y-1">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative p-6 text-center">
                  <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <span className="text-2xl">{String(businessData.settings.why_choose_us_icon3 || '⭐')}</span>
                  </div>
                  <h4 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-purple-700 transition-colors duration-300">
                    {String(businessData.settings.why_choose_us_title3 || 'Customer Focused')}
                  </h4>
                  <p className="text-gray-600 leading-relaxed">
                    {String(businessData.settings.why_choose_us_desc3 || '') || 'Your satisfaction is our top priority'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="group relative overflow-hidden bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl border-2 border-purple-100 hover:border-purple-300 transition-all duration-500 hover:shadow-xl transform hover:-translate-y-1">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative p-6 text-center">
                  <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <span className="text-2xl">⭐</span>
                  </div>
                  <h4 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-purple-700 transition-colors duration-300">
                    Customer Focused
                  </h4>
                  <p className="text-gray-600 leading-relaxed">
                    Your satisfaction is our top priority
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Enhanced Footer */}
          <div className="relative mt-8 text-center">
            <div className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-emerald-50 to-green-50 rounded-2xl border-2 border-emerald-200">
              <svg className="w-5 h-5 text-emerald-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-emerald-700 font-medium">Trusted by hundreds of satisfied customers</span>
            </div>
          </div>
        </div>
      )}




    </>
  );
}; 