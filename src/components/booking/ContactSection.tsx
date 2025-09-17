'use client';

import React from 'react';

interface ContactSectionProps {
  businessData: any;
  currentTemplate: string;
  customColors: {
    primary: string;
    secondary: string;
    accent: string;
  };
}

export default function ContactSection({ 
  businessData, 
  currentTemplate, 
  customColors 
}: ContactSectionProps) {
  if (!businessData?.page_show_contact) {
    return null;
  }

  return (
    <div className="mt-24">
      <div className="max-w-7xl mx-auto px-6">
        {currentTemplate === 'elegant' ? (
          // Elegant Contact Section Design
          <>
            {/* Editorial Header */}
            <div className="text-center mb-16">
              <div className="inline-block relative">
                {/* Decorative Elements */}
                <div className="absolute -top-6 -left-6 w-12 h-12 bg-gradient-to-br from-amber-200/30 to-orange-200/20 rounded-full animate-pulse"></div>
                <div className="absolute -top-4 -right-4 w-8 h-8 bg-gradient-to-br from-rose-200/30 to-pink-200/20 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></div>
                
                <h2 className="text-5xl font-serif font-bold text-gray-900 mb-6 tracking-tight relative">
                  Get In Touch & Find Us
                  {/* Underline decoration */}
                  <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 w-32 h-1 bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 rounded-full"></div>
                </h2>
                
                <p className="text-xl text-gray-600 font-serif italic max-w-3xl mx-auto leading-relaxed">
                  Connect with us through multiple channels - we're here to provide exceptional service and support
                </p>
                
                {/* Bottom decorative elements */}
                <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 flex items-center space-x-2">
                  <div className="w-2 h-2 bg-amber-400 rounded-full animate-bounce"></div>
                  <div className="w-1 h-1 bg-rose-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </div>
            </div>
          </>
        ) : (
          // Modern Contact Section Design (existing)
          <>
            {/* Section Header */}
            <div className="text-center mb-8">
              <h2 className={`${currentTemplate === 'modern' ? 'text-3xl' : 'text-2xl'} font-bold mb-3`} style={{ color: customColors.primary }}>
                📍 Get In Touch & Find Us
              </h2>
              <p className={`${currentTemplate === 'modern' ? 'text-lg' : 'text-base'} text-gray-600`}>
                Contact us or visit our location - we're here to help!
              </p>
            </div>
          </>
        )}

        {/* Contact Cards Grid */}
        {currentTemplate === 'elegant' ? (
          // Elegant Contact Layout
          <div className="space-y-16">
            {/* Main Contact Feature - Magazine Style */}
            <div className="grid lg:grid-cols-12 gap-12 items-start">
              {/* Large Contact Card - Takes up 8 columns */}
              <div className="lg:col-span-8">
                <div className="relative overflow-hidden bg-white border-l-8 border-amber-400 shadow-lg hover:shadow-xl transition-all duration-500">
                  {/* Decorative corner element */}
                  <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-amber-100 to-orange-100 transform translate-x-10 -translate-y-10 rotate-45"></div>
                  
                  <div className="p-10 pr-20">
                    <div className="flex items-start space-x-8">
                      <div className="flex-shrink-0">
                        <div className="w-20 h-20 bg-gradient-to-br from-amber-500 to-orange-600 rounded-3xl flex items-center justify-center text-white font-serif text-3xl shadow-xl">
                          📍
                        </div>
                      </div>
                      <div className="flex-1">
                        <h3 className="text-3xl font-serif font-bold text-gray-900 mb-4">Our Location & Contact</h3>
                        <p className="text-lg text-gray-600 font-serif leading-relaxed mb-6">
                          Find us at our convenient location and reach out through any of our contact methods. We're committed to providing exceptional service and support.
                        </p>
                        
                        {/* Contact Info Grid */}
                        <div className="grid md:grid-cols-2 gap-6">
                          {businessData?.address && (
                            <div className="flex items-start space-x-4">
                              <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center flex-shrink-0">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                              </div>
                              <div>
                                <h4 className="text-lg font-serif font-bold text-gray-900 mb-1">Address</h4>
                                <p className="text-gray-600 font-serif">{businessData.address}</p>
                                {businessData?.city && businessData?.state && (
                                  <p className="text-gray-500 font-serif text-sm">{businessData.city}, {businessData.state} {businessData.postal_code}</p>
                                )}
                              </div>
                            </div>
                          )}
                          
                          {businessData?.phone && (
                            <div className="flex items-start space-x-4">
                              <div className="w-12 h-12 bg-gradient-to-br from-rose-500 to-pink-600 rounded-2xl flex items-center justify-center flex-shrink-0">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                </svg>
                              </div>
                              <div>
                                <h4 className="text-lg font-serif font-bold text-gray-900 mb-1">Phone</h4>
                                <p className="text-gray-600 font-serif">{businessData.phone}</p>
                                <p className="text-gray-500 font-serif text-sm">Available for calls</p>
                              </div>
                            </div>
                          )}
                          
                          {businessData?.email && (
                            <div className="flex items-start space-x-4">
                              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center flex-shrink-0">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                              </div>
                              <div>
                                <h4 className="text-lg font-serif font-bold text-gray-900 mb-1">Email</h4>
                                <p className="text-gray-600 font-serif break-words">{businessData.email}</p>
                                <p className="text-gray-500 font-serif text-sm">Send us a message</p>
                              </div>
                            </div>
                          )}
                          
                          {businessData?.website && (
                            <div className="flex items-start space-x-4">
                              <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl flex items-center justify-center flex-shrink-0">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                                </svg>
                              </div>
                              <div>
                                <h4 className="text-lg font-serif font-bold text-gray-900 mb-1">Website</h4>
                                <p className="text-gray-600 font-serif break-words">{businessData.website}</p>
                                <p className="text-gray-500 font-serif text-sm">Visit our site</p>
                              </div>
                            </div>
                          )}
                        </div>
                        
                        {/* Action Buttons */}
                        <div className="flex flex-wrap gap-4 mt-8">
                          {businessData?.phone && (
                            <a 
                              href={`tel:${businessData.phone}`}
                              className="px-6 py-3 bg-gradient-to-r from-rose-500 to-pink-600 text-white font-serif font-medium rounded-xl hover:from-rose-600 hover:to-pink-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                            >
                              📞 Call Now
                            </a>
                          )}
                          {businessData?.email && (
                            <a 
                              href={`mailto:${businessData.email}`}
                              className="px-6 py-3 bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-serif font-medium rounded-xl hover:from-purple-600 hover:to-indigo-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                            >
                              ✉️ Send Email
                            </a>
                          )}
                          {businessData?.website && (
                            <a 
                              href={businessData.website} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-serif font-medium rounded-xl hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                            >
                              🌐 Visit Website
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sidebar Features - Takes up 4 columns */}
              <div className="lg:col-span-4 space-y-8">
                {/* Map/Directions Card */}
                <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 p-6 hover:shadow-lg transition-all duration-300">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                      <span className="text-2xl">🗺️</span>
                    </div>
                    <h3 className="text-xl font-serif font-bold text-emerald-900 mb-3">Get Directions</h3>
                    <p className="text-sm text-emerald-700 font-serif leading-relaxed mb-4">
                      {businessData?.address 
                        ? 'Find your way to our location with ease'
                        : 'Contact us for location details'
                      }
                    </p>
                    {businessData?.address ? (
                      <div className="space-y-2">
                        <button 
                          onClick={() => {
                            const encodedAddress = encodeURIComponent(businessData.address);
                            window.open(`https://www.google.com/maps/search/?api=1&query=${encodedAddress}`, '_blank');
                          }}
                          className="w-full px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-serif font-medium rounded-lg hover:from-emerald-600 hover:to-teal-700 transition-all duration-300"
                        >
                          View on Map
                        </button>
                        <button 
                          onClick={() => {
                            const encodedAddress = encodeURIComponent(businessData.address);
                            window.open(`https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`, '_blank');
                          }}
                          className="w-full px-4 py-2 bg-gradient-to-r from-teal-500 to-emerald-600 text-white font-serif font-medium rounded-lg hover:from-teal-600 hover:to-emerald-700 transition-all duration-300"
                        >
                          Get Directions
                        </button>
                      </div>
                    ) : (
                      <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
                        <p className="text-amber-800 text-sm font-serif">
                          Address not available - contact us for location details
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Response Time Card */}
                <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 p-6 hover:shadow-lg transition-all duration-300">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-600 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                      <span className="text-2xl">⏰</span>
                    </div>
                    <h3 className="text-xl font-serif font-bold text-amber-900 mb-3">Response Time</h3>
                    <p className="text-sm text-amber-700 font-serif leading-relaxed">
                      We typically respond to inquiries within 24 hours
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          // Modern Contact Layout (existing)
          <div className="grid gap-6" style={{
            gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))'
          }}>
            {/* Location Card */}
            <div className="bg-gradient-to-br from-white/95 to-white/80 backdrop-blur-lg rounded-2xl p-6 shadow-2xl border border-white/20 hover:shadow-3xl transition-all duration-300">
              <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center mr-4 shadow-lg">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">📍 Our Location</h3>
                  <p className="text-sm text-gray-600">Find us here & get in touch</p>
                </div>
              </div>
              
            {/* Location Display */}
              <div className="space-y-4">
                {/* Address Section */}
                {businessData?.address && (
                <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border-2 border-green-200 hover:border-green-300 transition-all duration-300">
                    <div className="flex items-start">
                    <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-900 text-lg mb-1">Business Address</h4>
                        <p className="text-gray-700 text-base leading-relaxed">{businessData.address}</p>
                        {businessData?.city && businessData?.state && (
                        <p className="text-gray-700 text-sm mt-1">{businessData.city}, {businessData.state} {businessData.postal_code}</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Phone Section */}
                {businessData?.phone && (
                  <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border-2 border-blue-200 hover:border-blue-300 transition-all duration-300">
                    <div className="flex items-start">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-900 text-lg mb-1">Phone Number</h4>
                        <p className="text-gray-700 text-base leading-relaxed">{businessData.phone}</p>
                        <p className="text-gray-600 text-sm mt-1">Call us anytime for assistance</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Email Section */}
                {businessData?.email && (
                  <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border-2 border-purple-200 hover:border-purple-300 transition-all duration-300">
                    <div className="flex items-start">
                      <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 00-2 2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-900 text-lg mb-1">Email Address</h4>
                        <p className="text-gray-700 text-base leading-relaxed break-words">{businessData.email}</p>
                        <p className="text-gray-600 text-sm mt-1">Send us a message anytime</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Website Section */}
                {businessData?.website && (
                  <div className="p-4 bg-gradient-to-r from-cyan-50 to-blue-50 rounded-xl border-2 border-cyan-200 hover:border-cyan-300 transition-all duration-300">
                    <div className="flex items-start">
                      <div className="w-10 h-10 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-900 text-lg mb-1">Website</h4>
                        <p className="text-gray-700 text-base leading-relaxed break-words">{businessData.website}</p>
                        <p className="text-gray-600 text-sm mt-1">Visit our online presence</p>
                      </div>
                    </div>
                  </div>
                )}
                
              {/* Map Navigation */}
              <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border-2 border-blue-200 hover:border-blue-300 transition-all duration-300">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mr-3">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-1.447-.894L15 4m0 13V4m-6 3l6-3" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 text-lg">📍 Get Directions</h4>
                        <p className="text-gray-700 text-base">
                          {businessData?.address 
                            ? 'Click below to view our location or get directions' 
                            : 'Address not available - contact us for location details'
                          }
                        </p>
                      </div>
                    </div>
                </div>
                
                <div className="mt-4 flex space-x-2">
                      <button 
                        onClick={() => {
                          if (businessData?.address) {
                            const encodedAddress = encodeURIComponent(businessData.address);
                            window.open(`https://www.google.com/maps/search/?api=1&query=${encodedAddress}`, '_blank');
                          }
                        }}
                        disabled={!businessData?.address}
                        className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all duration-300 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        🗺️ View Map
                      </button>
                      <button 
                        onClick={() => {
                          if (businessData?.address) {
                            const encodedAddress = encodeURIComponent(businessData.address);
                            window.open(`https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`, '_blank');
                          }
                        }}
                        disabled={!businessData?.address}
                        className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg hover:from-blue-600 hover:to-indigo-700 transition-all duration-300 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        🚗 Get Directions
                      </button>
                  </div>
                  
                  {/* Helpful message if no address is set */}
                  {!businessData?.address && (
                    <div className="mt-4 p-3 bg-amber-50 rounded-lg border border-amber-200">
                      <div className="flex items-center">
                        <span className="text-amber-600 mr-2">⚠️</span>
                        <p className="text-amber-800 text-sm">
                        Address not available - contact us for location details
                        </p>
                      </div>
                    </div>
                  )}
                        </div>
                        </div>
                      </div>


          {/* Contact Information Card */}
          {businessData?.page_show_contact && (
            <div className="bg-gradient-to-br from-white/95 to-white/80 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-white/20 hover:shadow-3xl transition-all duration-500 transform hover:scale-105">
              {/* Enhanced Header */}
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl animate-pulse">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </div>
                <h3 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
                  📞 Contact Us
                </h3>
                <p className="text-lg text-gray-600 font-medium">Get in touch with us today!</p>
                <div className="w-24 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 mx-auto mt-3 rounded-full"></div>
              </div>

              {/* Enhanced Contact Items */}
              <div className="space-y-6">
                {businessData?.phone && (
                  <div className="group relative overflow-hidden bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl border-2 border-indigo-100 hover:border-indigo-300 transition-all duration-500 hover:shadow-xl transform hover:-translate-y-1">
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    <div className="relative p-6">
                      <div className="flex items-start mb-4">
                        <div className="w-14 h-14 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center mr-5 shadow-lg group-hover:scale-110 transition-transform duration-300 flex-shrink-0">
                        <span className="text-2xl">📱</span>
                      </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xl font-bold text-gray-900 mb-1 group-hover:text-indigo-700 transition-colors duration-300 break-words">
                          {businessData.phone}
                        </p>
                        <p className="text-base text-gray-600 font-medium">Phone Number</p>
                        <p className="text-sm text-gray-500 mt-1">Call us anytime for assistance</p>
                      </div>
                      </div>
                      <div className="flex justify-center">
                        <a 
                          href={`tel:${businessData.phone}`}
                          className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-medium hover:from-indigo-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                        >
                          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                          </svg>
                          Call Now
                        </a>
                      </div>
                    </div>
                  </div>
                )}

                {businessData?.email && (
                  <div className="group relative overflow-hidden bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl border-2 border-purple-100 hover:border-purple-300 transition-all duration-500 hover:shadow-xl transform hover:-translate-y-1">
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    <div className="relative p-6 flex items-center">
                      <div className="w-14 h-14 bg-gradient-to-r from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center mr-5 shadow-lg group-hover:scale-110 transition-transform duration-300">
                        <span className="text-2xl">✉️</span>
                      </div>
                      <div className="flex-1">
                        <p className="text-2xl font-bold text-gray-900 mb-1 group-hover:text-purple-700 transition-colors duration-300">
                          {businessData.email}
                        </p>
                        <p className="text-base text-gray-600 font-medium">Email Address</p>
                        <p className="text-sm text-gray-500 mt-1">Send us a message anytime</p>
                      </div>
                      <div className="ml-4">
                        <a 
                          href={`mailto:${businessData.email}`}
                          className="inline-flex items-center px-3 py-1.5 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-lg text-sm font-medium hover:from-purple-600 hover:to-pink-700 transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg"
                        >
                          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                          Send Email
                        </a>
                      </div>
                    </div>
                  </div>
                )}

                {businessData?.website && (
                  <div className="group relative overflow-hidden bg-gradient-to-r from-blue-50 to-cyan-50 rounded-2xl border-2 border-blue-100 hover:border-blue-300 transition-all duration-500 hover:shadow-xl transform hover:-translate-y-1">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    <div className="relative p-6">
                      <div className="flex items-start mb-4">
                        <div className="w-14 h-14 bg-gradient-to-r from-blue-500 to-cyan-600 rounded-2xl flex items-center justify-center mr-5 shadow-lg group-hover:scale-110 transition-transform duration-300 flex-shrink-0">
                        <span className="text-2xl">🌐</span>
                      </div>
                        <div className="flex-1 min-w-0">
                        <p className="text-xl font-bold text-gray-900 mb-1 group-hover:text-blue-700 transition-colors duration-300">
                          Official Website
                        </p>
                        <p className="text-base text-gray-600 font-medium">Visit our online presence</p>
                        <p className="text-sm text-gray-500 mt-1">Explore more about our services</p>
                      </div>
                      </div>
                      <div className="flex justify-center">
                        <a 
                          href={businessData.website} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-cyan-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                        >
                          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                          Visit Site
                        </a>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Enhanced Footer */}
              <div className="mt-8 text-center">
                <div className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl border border-gray-200">
                  <svg className="w-5 h-5 text-gray-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-gray-600 font-medium">We typically respond within 24 hours</span>
                </div>
              </div>
            </div>
          )}
          </div>
        )}
      </div>
    </div>
  );
}