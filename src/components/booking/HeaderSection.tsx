'use client';

import React from 'react';
import Link from 'next/link';

interface HeaderSectionProps {
  businessData: any;
  currentTemplate: string;
  customColors: {
    primary: string;
    secondary: string;
    accent: string;
  };
}

export default function HeaderSection({ businessData, currentTemplate, customColors }: HeaderSectionProps) {
  return (
    <div className="relative">
      {businessData?.page_header_photo ? (
        // Header with uploaded media (photo or video)
        <div className="h-80 relative overflow-hidden">
          {businessData.page_header_photo.includes('data:video') ? (
            // Video header
            <video 
              src={businessData.page_header_photo} 
              className="w-full h-full object-cover"
              autoPlay
              muted
              loop
              playsInline
            />
          ) : (
            // Photo header
            <div 
              className="w-full h-full bg-cover bg-center" 
              style={{
                backgroundImage: `url(${businessData.page_header_photo})`
              }}
            />
          )}
          
          {/* Dark overlay for white text */}
          <div className="absolute inset-0 bg-black bg-opacity-50"></div>
          
          {/* Header content */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-white">
              <h1 className="text-4xl font-bold mb-2 drop-shadow-lg">{businessData?.page_title || businessData?.name}</h1>
              <p className="text-xl drop-shadow-md">{businessData?.page_description || businessData?.description}</p>
              {businessData?.page_welcome_message && (
                <p className="mt-4 text-lg drop-shadow-md">{businessData.page_welcome_message}</p>
              )}
            </div>
          </div>
        </div>
      ) : (
        // Header without media - beautiful animated hero with custom colors
        <div className="h-96 relative overflow-hidden">
          {currentTemplate === 'elegant' ? (
            // Elegant Hero Design
            <>
              {/* Elegant Background */}
              <div className="absolute inset-0">
                {/* Primary gradient background */}
                <div 
                  className="absolute inset-0 opacity-95"
                  style={{
                    background: `linear-gradient(135deg, #1f2937 0%, #374151 50%, #4b5563 100%)`
                  }}
                ></div>
                
                {/* Editorial-style floating elements */}
                <div className="absolute inset-0 overflow-hidden">
                  {/* Magazine-style geometric shapes */}
                  <div className="absolute top-16 left-16 w-24 h-24 bg-gradient-to-br from-amber-200/20 to-orange-200/15 transform -rotate-12 animate-float-slow rounded-lg"></div>
                  <div className="absolute top-24 right-20 w-20 h-20 bg-gradient-to-br from-rose-200/20 to-pink-200/15 transform rotate-12 animate-float-fast rounded-lg"></div>
                  <div className="absolute bottom-20 left-20 w-16 h-16 bg-gradient-to-br from-emerald-200/20 to-teal-200/15 transform -rotate-6 animate-float rounded-lg"></div>
                  <div className="absolute bottom-24 right-16 w-28 h-28 bg-gradient-to-br from-purple-200/20 to-indigo-200/15 transform rotate-6 animate-float-slow rounded-lg"></div>
                  
                  {/* Editorial decorative lines */}
                  <div className="absolute top-1/3 left-0 w-32 h-px bg-gradient-to-r from-transparent via-amber-400/40 to-transparent animate-pulse"></div>
                  <div className="absolute top-1/3 right-0 w-32 h-px bg-gradient-to-l from-transparent via-rose-400/40 to-transparent animate-pulse" style={{ animationDelay: '1s' }}></div>
                  <div className="absolute bottom-1/3 left-0 w-24 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent animate-pulse" style={{ animationDelay: '2s' }}></div>
                  <div className="absolute bottom-1/3 right-0 w-24 h-px bg-gradient-to-l from-transparent via-purple-400/40 to-transparent animate-pulse" style={{ animationDelay: '3s' }}></div>
                </div>
                
                {/* Sophisticated pattern overlay */}
                <div className="absolute inset-0 opacity-5">
                  <div className="absolute inset-0" style={{
                    backgroundImage: `radial-gradient(circle at 20% 20%, #f59e0b 1px, transparent 1px)`,
                    backgroundSize: '60px 60px'
                  }}></div>
                  <div className="absolute inset-0" style={{
                    backgroundImage: `radial-gradient(circle at 80% 80%, #ec4899 1px, transparent 1px)`,
                    backgroundSize: '80px 80px'
                  }}></div>
                </div>
              </div>
            </>
          ) : (
            // Modern Hero Design (existing)
            <>
              {/* Animated Background */}
              <div className="absolute inset-0">
                {/* Primary gradient background */}
                <div 
                  className="absolute inset-0 opacity-90"
                  style={{
                    background: `linear-gradient(135deg, ${customColors.primary} 0%, ${customColors.secondary} 50%, ${customColors.accent} 100%)`
                  }}
                ></div>
                
                {/* Animated floating shapes */}
                <div className="absolute inset-0 overflow-hidden">
                  {/* Floating circles */}
                  <div 
                    className="absolute top-10 left-10 w-20 h-20 rounded-full opacity-20 animate-float-slow"
                    style={{ 
                      backgroundColor: customColors.accent
                    }}
                  ></div>
                  <div 
                    className="absolute top-20 right-20 w-16 h-16 rounded-full opacity-30 animate-float-fast"
                    style={{ 
                      backgroundColor: customColors.secondary
                    }}
                  ></div>
                  <div 
                    className="absolute bottom-20 left-20 w-12 h-12 rounded-full opacity-25 animate-float"
                    style={{ 
                      backgroundColor: customColors.primary
                    }}
                  ></div>
                  
                  {/* Floating squares */}
                  <div 
                    className="absolute top-32 left-1/4 w-8 h-8 opacity-20 rotate-45 animate-float-slow"
                    style={{ 
                      backgroundColor: customColors.accent
                    }}
                  ></div>
                  <div 
                    className="absolute bottom-32 right-1/4 w-6 h-6 opacity-30 rotate-45 animate-float-fast"
                    style={{ 
                      backgroundColor: customColors.secondary
                    }}
                  ></div>
                </div>
                
                {/* Subtle pattern overlay */}
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute inset-0" style={{
                    backgroundImage: `radial-gradient(circle at 25% 25%, ${customColors.accent} 2px, transparent 2px)`,
                    backgroundSize: '50px 50px'
                  }}></div>
                </div>
              </div>
            </>
          )}
          
          {/* Content */}
          <div className="relative z-10 h-full flex items-center justify-center">
            <div className="text-center text-white max-w-5xl mx-auto px-6">
              {currentTemplate === 'elegant' ? (
                // Elegant Hero Content
                <>
                  {/* Editorial Title */}
                  <div className="mb-8">
                    <div className="inline-block relative">
                      {/* Decorative elements */}
                      <div className="absolute -top-6 -left-6 w-12 h-12 bg-gradient-to-br from-amber-400/20 to-orange-400/10 rounded-full animate-pulse"></div>
                      <div className="absolute -top-4 -right-4 w-8 h-8 bg-gradient-to-br from-rose-400/20 to-pink-400/10 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></div>
                      
                      <h1 className="text-5xl md:text-7xl font-serif font-bold mb-6 drop-shadow-2xl tracking-tight animate-fade-in">
                        {businessData?.page_title || businessData?.name}
                      </h1>
                      
                      {/* Elegant underline */}
                      <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 w-32 h-1 bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 rounded-full animate-pulse"></div>
                    </div>
                  </div>
                  
                  {/* Editorial Description */}
                  <div className="mb-8">
                    <p className="text-2xl md:text-3xl font-serif italic mb-6 drop-shadow-lg animate-fade-in" style={{ animationDelay: '0.3s' }}>
                      {businessData?.page_description || businessData?.description}
                    </p>
                    
                    {businessData?.page_welcome_message && (
                      <p className="text-xl md:text-2xl font-serif drop-shadow-md animate-fade-in" style={{ animationDelay: '0.5s' }}>
                        {businessData.page_welcome_message}
                      </p>
                    )}
                  </div>
                  
                  {/* Editorial Info Cards */}
                  <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
                    {businessData?.settings?.general?.business_description && (
                      <div className="p-6 bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 hover:bg-white/15 transition-all duration-500 animate-fade-in" style={{ animationDelay: '0.7s' }}>
                        <div className="flex items-center mb-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center mr-3">
                            <span className="text-white text-lg">✨</span>
                          </div>
                          <h3 className="text-amber-100 font-serif font-semibold text-lg">About Our Service</h3>
                        </div>
                        <p className="text-white/95 font-serif leading-relaxed">
                          {businessData.settings.general.business_description}
                        </p>
                      </div>
                    )}

                    {businessData?.settings?.general?.special_instructions && (
                      <div className="p-6 bg-gradient-to-br from-amber-500/20 to-orange-500/10 backdrop-blur-lg rounded-2xl border border-amber-300/30 hover:from-amber-500/30 hover:to-orange-500/20 transition-all duration-500 animate-fade-in" style={{ animationDelay: '0.9s' }}>
                        <div className="flex items-center mb-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-rose-400 to-pink-500 rounded-full flex items-center justify-center mr-3">
                            <span className="text-white text-lg">💡</span>
                          </div>
                          <h3 className="text-amber-100 font-serif font-semibold text-lg">Special Instructions</h3>
                        </div>
                        <p className="text-white/95 font-serif leading-relaxed">
                          {businessData.settings.general.special_instructions}
                        </p>
                      </div>
                    )}
                  </div>
                  
                  {/* Elegant decorative elements */}
                  <div className="mt-12 flex items-center justify-center space-x-4 animate-fade-in" style={{ animationDelay: '1.1s' }}>
                    <div className="w-3 h-3 bg-amber-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-rose-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    <div className="w-3 h-3 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                  </div>
                </>
              ) : (
                // Modern Hero Content (existing)
                <>
                  {/* Animated title */}
                  <h1 className="text-4xl md:text-5xl font-bold mb-3 drop-shadow-lg animate-fade-in">
                    {businessData?.page_title || businessData?.name}
                  </h1>
                  
                  {/* Animated description */}
                  <p className="text-xl md:text-2xl mb-4 drop-shadow-md animate-fade-in" style={{ animationDelay: '0.2s' }}>
                    {businessData?.page_description || businessData?.description}
                  </p>
                  
                  {/* Animated welcome message */}
                  {businessData?.page_welcome_message && (
                    <p className="text-lg md:text-xl mb-4 drop-shadow-md animate-fade-in" style={{ animationDelay: '0.4s' }}>
                      {businessData.page_welcome_message}
                    </p>
                  )}
                  
                  {/* Additional Company Information */}
                  {businessData?.settings?.general?.business_description && (
                    <div className="mt-4 p-4 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 max-w-3xl mx-auto animate-fade-in" style={{ animationDelay: '0.6s' }}>
                      <p className="text-white/95 text-lg leading-relaxed">
                        {businessData.settings.general.business_description}
                      </p>
                    </div>
                  )}

                  {/* Special Instructions */}
                  {businessData?.settings?.general?.special_instructions && (
                    <div className="mt-4 p-4 bg-amber-500/20 backdrop-blur-sm rounded-xl border border-amber-300/30 max-w-3xl mx-auto animate-fade-in" style={{ animationDelay: '1s' }}>
                      <div className="flex items-center justify-center mb-2">
                        <span className="text-amber-300 text-2xl mr-2">💡</span>
                        <h3 className="text-amber-100 font-semibold text-lg">Special Instructions</h3>
                      </div>
                      <p className="text-amber-100/90 text-base leading-relaxed">
                        {businessData.settings.general.special_instructions}
                      </p>
                    </div>
                  )}
                </>
              )}

            {/* Rating Display */}
              <div className="flex items-center justify-center space-x-3 mt-4 animate-fade-in" style={{ animationDelay: '1.2s' }}>
              <div className="flex items-center space-x-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <svg
                    key={star}
                    className={`w-6 h-6 ${
                      star <= (businessData?.average_rating || 0)
                        ? 'text-yellow-400 fill-current'
                        : 'text-white/60'
                    }`}
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <div className="text-white/90">
                <span className="font-semibold">{businessData?.average_rating?.toFixed(1) || '0.0'}</span>
                <span className="text-white/70">/5</span>
                {businessData?.total_ratings && (
                  <span className="text-white/70 ml-2">({businessData.total_ratings} reviews)</span>
                )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row justify-center gap-4 mt-6 animate-fade-in" style={{ animationDelay: '1.4s' }}>
                {/* About Me Button */}
                <Link
                  href="/about"
                  className="group inline-flex items-center px-8 py-4 bg-white/20 backdrop-blur-md border-2 border-white/30 text-white rounded-2xl font-semibold text-lg hover:bg-white/30 hover:border-white/50 transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl"
                >
                  <svg className="w-6 h-6 mr-3 group-hover:bounce transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span className="mr-2">👋 About Me</span>
                  <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>

                {/* View My Work Button - Only show if photo gallery is enabled */}
                {businessData?.page_show_photo_gallery && (
                  <Link
                    href="/gallery"
                    className="group inline-flex items-center px-8 py-4 bg-white/20 backdrop-blur-md border-2 border-white/30 text-white rounded-2xl font-semibold text-lg hover:bg-white/30 hover:border-white/50 transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl"
                  >
                    <svg className="w-6 h-6 mr-3 group-hover:rotate-12 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="mr-2">📸 View My Work</span>
                    <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}