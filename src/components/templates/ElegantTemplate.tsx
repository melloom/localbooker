import React from 'react';

interface ElegantTemplateProps {
  businessData: any;
  services: any[];
  customColors: {
    primary: string;
    secondary: string;
    accent: string;
  };
  templateStyles: any;
}

export const ElegantTemplate: React.FC<ElegantTemplateProps> = ({
  businessData,
  services,
  customColors,
  templateStyles
}) => {
  return (
    <>
      {/* Magazine-Style Asymmetrical Layout */}
      <div className="relative mb-16">
        {/* Main Feature Section - Left Side */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Large Feature Card - Takes up 8 columns */}
          <div className="lg:col-span-8">
            <div className="relative overflow-hidden bg-white border-l-4 border-amber-400 shadow-lg hover:shadow-xl transition-all duration-500">
              {/* Decorative corner element */}
              <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-amber-100 to-orange-100 transform translate-x-10 -translate-y-10 rotate-45"></div>
              
              <div className="p-8 pr-16">
                <div className="flex items-start space-x-6">
                  <div className="flex-shrink-0">
                    <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white font-serif text-2xl font-bold">
                      {services.length}
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-serif font-bold text-gray-900 mb-2">Premium Services</h3>
                    <p className="text-gray-600 font-serif leading-relaxed">
                      Discover our curated collection of {services.length} exceptional services, each designed to exceed your expectations and deliver unparalleled quality.
                    </p>
                    <div className="mt-4 flex items-center text-sm text-amber-600 font-medium">
                      <span className="w-2 h-2 bg-amber-500 rounded-full mr-2"></span>
                      Available 24/7 for your convenience
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar Stats - Takes up 4 columns */}
          <div className="lg:col-span-4 space-y-6">
            {/* First Sidebar Card */}
            <div className="bg-gradient-to-br from-rose-50 to-pink-50 border border-rose-200 p-6 hover:shadow-lg transition-all duration-300">
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-rose-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h4 className="text-xl font-serif font-bold text-rose-900 mb-1">24/7</h4>
                <p className="text-sm text-rose-700 font-medium">Always Available</p>
              </div>
            </div>

            {/* Second Sidebar Card */}
            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 p-6 hover:shadow-lg transition-all duration-300">
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h4 className="text-xl font-serif font-bold text-emerald-900 mb-1">100%</h4>
                <p className="text-sm text-emerald-700 font-medium">Satisfaction</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Editorial-Style Why Choose Us Section */}
      {businessData?.page_show_why_choose_us && (
        <div className="relative mb-20">
          {/* Section Header with Editorial Typography */}
          <div className="text-center mb-12">
            <div className="inline-block">
              <h2 className="text-5xl font-serif font-bold text-gray-900 mb-4 tracking-tight">
                Why Choose Us
              </h2>
              <div className="w-full h-1 bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 mb-4"></div>
              <p className="text-xl text-gray-600 font-serif italic max-w-2xl mx-auto">
                The distinctive qualities that set our services apart in the marketplace
              </p>
            </div>
          </div>

          {/* Editorial Layout - Two Column with Feature */}
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Feature - Left Column */}
            <div className="lg:col-span-2">
              <div className="relative bg-white border-l-8 border-amber-400 shadow-lg hover:shadow-xl transition-all duration-500">
                <div className="p-8">
                  <div className="flex items-start space-x-6">
                    <div className="flex-shrink-0">
                      <div className="w-20 h-20 bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white font-serif text-3xl">
                        {businessData?.settings?.why_choose_us_icon1 || '💎'}
                      </div>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-3xl font-serif font-bold text-gray-900 mb-3">
                        {businessData?.settings?.why_choose_us_title1 || 'Professional Excellence'}
                      </h3>
                      <p className="text-lg text-gray-600 font-serif leading-relaxed mb-4">
                        {businessData?.settings?.why_choose_us_desc1 || 'We deliver exceptional quality and attention to detail in every service we provide, ensuring your complete satisfaction.'}
                      </p>
                      <div className="flex items-center text-amber-600 font-medium">
                        <span className="w-3 h-3 bg-amber-500 rounded-full mr-3"></span>
                        Trusted by professionals worldwide
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar Features - Right Column */}
            <div className="space-y-6">
              {/* Feature 2 */}
              <div className="bg-gradient-to-br from-rose-50 to-pink-50 border border-rose-200 p-6 hover:shadow-lg transition-all duration-300">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-rose-500 to-pink-600 rounded-full flex items-center justify-center text-white text-xl flex-shrink-0">
                    {businessData?.settings?.why_choose_us_icon2 || '🌟'}
                  </div>
                  <div>
                    <h4 className="text-lg font-serif font-bold text-gray-900 mb-2">
                      {businessData?.settings?.why_choose_us_title2 || 'Excellence'}
                    </h4>
                    <p className="text-sm text-gray-600 font-serif leading-relaxed">
                      {businessData?.settings?.why_choose_us_desc2 || 'We strive for excellence in everything we do, ensuring the best possible outcomes.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Feature 3 */}
              <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 p-6 hover:shadow-lg transition-all duration-300">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center text-white text-xl flex-shrink-0">
                    {businessData?.settings?.why_choose_us_icon3 || '🎯'}
                  </div>
                  <div>
                    <h4 className="text-lg font-serif font-bold text-gray-900 mb-2">
                      {businessData?.settings?.why_choose_us_title3 || 'Results'}
                    </h4>
                    <p className="text-sm text-gray-600 font-serif leading-relaxed">
                      {businessData?.settings?.why_choose_us_desc3 || 'Proven track record of delivering outstanding results for our clients.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Editorial Quote Section */}
          <div className="mt-12 text-center">
            <div className="max-w-4xl mx-auto">
              <blockquote className="text-2xl font-serif italic text-gray-700 leading-relaxed mb-6">
                "Excellence is never an accident. It is always the result of high intention, sincere effort, and intelligent execution."
              </blockquote>
              <div className="flex items-center justify-center space-x-4">
                <div className="w-16 h-px bg-gradient-to-r from-transparent to-amber-400"></div>
                <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                <div className="w-16 h-px bg-gradient-to-l from-transparent to-amber-400"></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Elegant Spacing if Why Choose Us is enabled */}
      {businessData?.page_show_why_choose_us && (
        <div className="mb-20">
          <div className="w-full h-px bg-gradient-to-r from-transparent via-amber-300 to-transparent"></div>
        </div>
      )}
    </>
  );
}; 