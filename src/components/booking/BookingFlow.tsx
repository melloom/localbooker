'use client';

import React, { useState } from 'react';

interface Service {
  id: number;
  name: string;
  description?: string;
  price: number;
  duration_minutes: number;
  is_active: boolean;
  category_id?: string | null;
}

interface BookingFlowProps {
  bookingStep: 'service' | 'datetime' | 'details' | 'confirmation' | 'waitlist';
  services: Service[];
  serviceCategories: Array<{ id: string; name: string }>;
  selectedCategory: string;
  selectedService: number | null;
  selectedDate: string;
  selectedTime: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  notes: string;
  currentTemplate: string;
  customColors: {
    primary: string;
    secondary: string;
    accent: string;
  };
  templateStyles: any;
  businessData: any;
  bookingStatus?: 'pending' | 'confirmed' | null;
  setSelectedCategory: (category: string) => void;
  setBookingStep: (step: 'service' | 'datetime' | 'details' | 'confirmation') => void;
  setSelectedDate: (date: string) => void;
  setSelectedTime: (time: string) => void;
  setCustomerName: (name: string) => void;
  setCustomerEmail: (email: string) => void;
  setCustomerPhone: (phone: string) => void;
  setNotes: (notes: string) => void;
  onServiceSelection: (serviceId: number) => void;
  onDateTimeSelection: () => void;
  onDetailsSubmission: () => void;
  onWaitlistJoin?: (waitlistData: any) => void;
}

export default function BookingFlow({
  bookingStep,
  services,
  serviceCategories,
  selectedCategory,
  selectedService,
  selectedDate,
  selectedTime,
  customerName,
  customerEmail,
  customerPhone,
  notes,
  currentTemplate,
  customColors,
  templateStyles,
  businessData,
  bookingStatus,
  setSelectedCategory,
  setBookingStep,
  setSelectedDate,
  setSelectedTime,
  setCustomerName,
  setCustomerEmail,
  setCustomerPhone,
  setNotes,
  onServiceSelection,
  onDateTimeSelection,
  onDetailsSubmission,
  onWaitlistJoin,
}: BookingFlowProps) {
  
  const [peakPricingInfo, setPeakPricingInfo] = useState<any>(null);

  // Check peak pricing when service is selected
  const checkPeakPricing = async (serviceId: number) => {
    if (!businessData?.id || !selectedDate || !selectedTime) return;

    try {
      const service = services.find(s => s.id === serviceId);
      if (!service) return;

      const response = await fetch('/api/pricing/peak', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          businessId: businessData.id,
          serviceId: serviceId,
          date: selectedDate,
          time: selectedTime,
          basePrice: service.price
        })
      });

      const pricingData = await response.json();
      if (response.ok) {
        setPeakPricingInfo(pricingData);
      }
    } catch (error) {
      console.error('Error checking peak pricing:', error);
    }
  };

  const renderServiceSelection = () => (
    <div className="space-y-8">
      {currentTemplate === 'elegant' ? (
        // Elegant Service Selection Design
        <div className="relative">
          {/* Editorial Header */}
          <div className="text-center mb-12">
            <div className="inline-block relative">
              {/* Decorative Elements */}
              <div className="absolute -top-4 -left-4 w-8 h-8 bg-gradient-to-br from-amber-200/30 to-orange-200/20 rounded-full animate-pulse"></div>
              <div className="absolute -top-2 -right-2 w-4 h-4 bg-gradient-to-br from-rose-200/30 to-pink-200/20 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></div>
              
              <h2 className="text-5xl font-serif font-bold text-gray-900 mb-4 tracking-tight relative">
                Choose Your Service
                {/* Underline decoration */}
                <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-24 h-1 bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 rounded-full"></div>
              </h2>
              
              <p className="text-xl text-gray-600 font-serif italic max-w-2xl mx-auto leading-relaxed">
                Select from our curated collection of premium services, each designed to deliver exceptional results
              </p>
              
              {/* Bottom decorative elements */}
              <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 flex items-center space-x-2">
                <div className="w-2 h-2 bg-amber-400 rounded-full animate-bounce"></div>
                <div className="w-1 h-1 bg-rose-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        // Modern Service Selection Design (existing)
        <div className="text-center">
          <div className="mb-6">
            <div className="w-32 h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent mx-auto mb-4 animate-pulse"></div>
            <div className="w-20 h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent mx-auto animate-pulse" style={{ animationDelay: '0.5s' }}></div>
          </div>
          
          <h2 className={`${templateStyles.modernText} text-4xl font-bold mb-4`} style={{ color: customColors.primary }}>
            🚀 Select Your Service
          </h2>
          <p className="text-xl text-gray-600">
            Pick the perfect service for your needs
          </p>
          
          <div className="mt-6">
            <div className="w-20 h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent mx-auto mb-4 animate-pulse" style={{ animationDelay: '0.5s' }}></div>
            <div className="w-32 h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent mx-auto animate-pulse"></div>
          </div>
        </div>
      )}

      {services.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Services Available</h3>
          <p className="text-gray-600">This business hasn&apos;t added any services yet. Please check back later or contact them directly.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Service Category Navigation */}
          {serviceCategories.length > 0 ? (
            <>
              {/* Category Info */}
              <div className="text-center mb-4">
                <p className="text-sm text-gray-600">
                  💡 <strong>Tip:</strong> Browse services by category to find exactly what you need
                </p>
              </div>
              
              {/* Category Tabs */}
              <div className="flex flex-wrap gap-3 mb-6 justify-center">
                <button
                  onClick={() => setSelectedCategory('all')}
                  className={`${templateStyles.buttonStyle} font-medium transition-all duration-300 transform hover:scale-105 ${
                    selectedCategory === 'all'
                      ? 'text-white shadow-lg scale-105'
                      : 'text-gray-700 bg-gray-100 hover:bg-gray-200'
                  }`}
                  style={{
                    backgroundColor: selectedCategory === 'all' ? customColors.primary : undefined,
                    boxShadow: selectedCategory === 'all' ? `0 10px 25px ${customColors.primary}40` : undefined
                  }}
                >
                  <div className="flex items-center space-x-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2H5a2 2 0 00-2 2v2m14 0V5a2 2 0 00-2-2H5a2 2 0 00-2 2v2" />
                    </svg>
                    <span>All Services</span>
                    <span className="ml-1 px-2 py-0.5 text-xs bg-white/20 rounded-full">
                      {services.length}
                    </span>
                  </div>
                </button>
                
                {serviceCategories.map((category) => {
                  const categoryServiceCount = services.filter(service => service.category_id === category.id).length;
                  return (
                  <button
                      key={category.id}
                      onClick={() => setSelectedCategory(category.id)}
                    className={`${templateStyles.buttonStyle} font-medium transition-all duration-300 transform hover:scale-105 ${
                        selectedCategory === category.id
                        ? 'text-white shadow-lg scale-105'
                        : 'text-gray-700 bg-gray-100 hover:bg-gray-200'
                    }`}
                    style={{
                        backgroundColor: selectedCategory === category.id ? customColors.primary : undefined,
                        boxShadow: selectedCategory === category.id ? `0 10px 25px ${customColors.primary}40` : undefined
                    }}
                  >
                    <div className="flex items-center space-x-2">
                      <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{
                          background: selectedCategory === category.id 
                          ? 'rgba(255,255,255,0.3)' 
                          : `linear-gradient(to right, ${customColors.primary}, ${customColors.secondary})`
                      }}>
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <span>{category.name}</span>
                        <span className="ml-1 px-2 py-0.5 text-xs bg-white/20 rounded-full">
                          {categoryServiceCount}
                        </span>
                    </div>
                  </button>
                  );
                })}
              </div>

              {/* Category Header */}
              {selectedCategory !== 'all' && (
                <div className={`${templateStyles.cardStyle} p-4 mb-6`} style={{
                  background: templateStyles.accentBg,
                  border: templateStyles.borderStyle
                }}>
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{
                      background: `linear-gradient(to right, ${customColors.primary}, ${customColors.secondary})`
                    }}>
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800">
                        {serviceCategories.find(cat => cat.id === selectedCategory)?.name || selectedCategory}
                      </h3>
                      <p className="text-gray-600 text-sm">
                        Services in the {serviceCategories.find(cat => cat.id === selectedCategory)?.name || selectedCategory} category
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Services Grid */}
              <div className="grid gap-4">
                {(() => {
                  let servicesToShow = services;
                  
                  if (selectedCategory !== 'all') {
                    // Filter services by actual category_id
                    servicesToShow = services.filter(service => service.category_id === selectedCategory);
                  }
                  
                  if (servicesToShow.length === 0) {
                    return (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                          </svg>
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                          {selectedCategory === 'all' 
                            ? "No Services Available" 
                            : `No Services in "${serviceCategories.find(cat => cat.id === selectedCategory)?.name || selectedCategory}" Category`
                          }
                        </h3>
                        <p className="text-gray-600 mb-4">
                          {selectedCategory === 'all' 
                            ? "This business hasn't added any services yet. Please check back later or contact them directly."
                            : `No services found in the "${serviceCategories.find(cat => cat.id === selectedCategory)?.name || selectedCategory}" category. Try selecting a different category or view all services.`
                          }
                        </p>
                        {selectedCategory !== 'all' && (
                          <button
                            onClick={() => setSelectedCategory('all')}
                            className="px-4 py-2 text-white rounded-lg transition-colors hover:opacity-90"
                            style={{
                              backgroundColor: customColors.primary
                            }}
                          >
                            View All Services
                          </button>
                        )}
                      </div>
                    );
                  }
                  
                  return servicesToShow.map((service, index) => (
                    currentTemplate === 'elegant' ? (
                      // Elegant Service Card Design
                      <div
                        key={service.id}
                        onClick={() => onServiceSelection(service.id)}
                        className="group relative bg-white border-l-8 border-amber-400 shadow-lg hover:shadow-2xl transition-all duration-700 cursor-pointer overflow-hidden"
                        style={{
                          animationDelay: `${index * 0.1}s`,
                          animation: 'fadeInUp 0.6s ease-out forwards'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'translateY(-8px) scale(1.02)';
                          e.currentTarget.style.boxShadow = '0 25px 50px rgba(245, 158, 11, 0.2)';
                          e.currentTarget.style.borderLeftColor = customColors.primary;
                          e.currentTarget.style.background = `linear-gradient(135deg, white 0%, ${customColors.primary}08 100%)`;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'translateY(0) scale(1)';
                          e.currentTarget.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.1)';
                          e.currentTarget.style.borderLeftColor = '#f59e0b';
                          e.currentTarget.style.background = 'white';
                        }}
                      >
                        {/* Decorative corner element */}
                        <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-amber-100/50 to-orange-100/30 transform translate-x-8 -translate-y-8 rotate-45 group-hover:scale-110 transition-transform duration-500"></div>
                        
                        <div className="relative p-8 pr-16">
                          <div className="flex items-start space-x-6">
                            <div className="flex-shrink-0">
                              <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl flex items-center justify-center text-white font-serif text-2xl font-bold group-hover:scale-110 transition-transform duration-300">
                                {service.name.charAt(0)}
                              </div>
                            </div>
                            <div className="flex-1">
                              <h3 className="text-2xl font-serif font-bold text-gray-900 mb-2 group-hover:text-amber-700 transition-colors duration-300">
                                {service.name}
                              </h3>
                              {service.description && (
                                <p className="text-gray-600 font-serif leading-relaxed mb-4">
                                  {service.description}
                                </p>
                              )}
                              <div className="flex items-center space-x-6 text-sm text-gray-500">
                                <span className="flex items-center">
                                  <svg className="w-4 h-4 mr-2 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                  </svg>
                                  {service.duration_minutes} minutes
                                </span>
                                <span className="flex items-center">
                                  <svg className="w-4 h-4 mr-2 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                  </svg>
                                  Professional service
                                </span>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-3xl font-serif font-bold text-amber-600 mb-1">${service.price}</p>
                              <p className="text-sm text-gray-500 font-serif">per session</p>
                              <div className="mt-4">
                                <button 
                                  onClick={() => {
                                    onServiceSelection(service.id);
                                    checkPeakPricing(service.id);
                                  }}
                                  className="px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-serif font-medium rounded-xl hover:from-amber-600 hover:to-orange-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                                >
                                  Select Service
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      // Modern Service Card Design (existing)
                      <div
                        key={service.id}
                        onClick={() => onServiceSelection(service.id)}
                        className={`service-card ${templateStyles.cardStyle} p-8 cursor-pointer transition-all duration-500 hover:scale-105`}
                        style={{
                          transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)'
                        } as React.CSSProperties}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'translateY(-8px) scale(1.03)';
                          e.currentTarget.style.boxShadow = `0 25px 50px ${customColors.primary}30, 0 0 0 1px ${customColors.primary}20`;
                          e.currentTarget.style.background = `linear-gradient(135deg, white 0%, ${customColors.primary}10 100%)`;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'translateY(0) scale(1)';
                          e.currentTarget.style.boxShadow = 'none';
                          e.currentTarget.style.background = '';
                        }}
                      >
                      {currentTemplate === 'modern' && (
                        <div className="absolute top-4 right-4">
                          <div className="w-3 h-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full animate-pulse"></div>
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center mb-3">
                            {currentTemplate === 'modern' && (
                              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center mr-3">
                                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                              </div>
                            )}
                            <div>
                              <h4 className={`${currentTemplate === 'modern' ? 'text-xl' : 'text-lg'} font-semibold text-gray-900 mb-1`}>{service.name}</h4>
                                                          {currentTemplate === 'modern' && (
                            <div className="flex items-center space-x-2">
                              <span className="px-2 py-1 bg-gradient-to-r from-blue-500/20 to-purple-600/20 text-blue-700 text-xs font-medium rounded-full animate-pulse">
                                ⭐ Premium
                              </span>
                              <span className="px-2 py-1 bg-gradient-to-r from-green-500/20 to-emerald-600/20 text-green-700 text-xs font-medium rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}>
                                🔥 Popular
                              </span>
                              <span className="px-2 py-1 bg-gradient-to-r from-orange-500/20 to-red-600/20 text-orange-700 text-xs font-medium rounded-full animate-pulse" style={{ animationDelay: '1s' }}>
                                ⚡ Fast
                              </span>
                            </div>
                          )}
                            </div>
                          </div>
                          
                          {service.description && (
                            <p className={`${currentTemplate === 'modern' ? 'text-base' : 'text-sm'} text-gray-600 mb-3`}>{service.description}</p>
                          )}
                          
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <span className="flex items-center">
                              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              {service.duration_minutes} min
                            </span>
                            <span className="flex items-center">
                              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              Professional service
                            </span>
                            {currentTemplate === 'modern' && (
                              <span className="flex items-center">
                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                Instant booking
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-right ml-4">
                          <p className={`${currentTemplate === 'modern' ? 'text-3xl' : 'text-2xl'} font-bold`} style={{ color: customColors.primary }}>${service.price}</p>
                          <p className="text-xs text-gray-500">per session</p>
                          
                          {/* Peak Pricing Information */}
                          {peakPricingInfo && peakPricingInfo.isPeakHours && (
                            <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded-lg">
                              <p className="text-sm font-medium text-yellow-800">Peak Hours Pricing</p>
                              <p className="text-lg font-bold text-yellow-900">${peakPricingInfo.peakPrice}</p>
                              {peakPricingInfo.showBreakdown && (
                                <div className="text-xs text-yellow-700">
                                  <p>Base: ${peakPricingInfo.basePrice}</p>
                                  <p>Surcharge: +${peakPricingInfo.peakSurcharge}</p>
                                </div>
                              )}
                            </div>
                          )}
                          
                          {currentTemplate === 'modern' && (
                            <div className="mt-2">
                              <button 
                                onClick={() => {
                                  onServiceSelection(service.id);
                                  checkPeakPricing(service.id);
                                }}
                                className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white text-sm font-medium rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105"
                              >
                                Select Service
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    )
                  ));
                })()}
              </div>
            </>
          ) : (
            // Fallback: Display all services without categories
            <div className="grid gap-4">
              {services.map((service) => (
                <div
                  key={service.id}
                  onClick={() => onServiceSelection(service.id)}
                  className={`service-card border ${templateStyles.cardStyle} p-4 cursor-pointer transition-all duration-300 hover:shadow-md`}
                  style={{
                    borderColor: 'rgb(229, 231, 235)',
                    transition: 'all 0.3s ease'
                  } as React.CSSProperties}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = customColors.primary + '80';
                    e.currentTarget.style.backgroundColor = customColors.primary + '08';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = `0 10px 25px ${customColors.primary}20`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'rgb(229, 231, 235)';
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h4 className="text-lg font-semibold text-gray-900 mb-1">{service.name}</h4>
                      {service.description && (
                        <p className="text-gray-600 text-sm mb-2">{service.description}</p>
                      )}
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <span className="flex items-center">
                          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          {service.duration_minutes} min
                        </span>
                        <span className="text-gray-500">
                          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Professional service
                        </span>
                      </div>
                    </div>
                    <div className="text-right ml-4">
                      <p className="text-2xl font-bold" style={{ color: customColors.primary }}>${service.price}</p>
                      <p className="text-xs text-gray-500">per session</p>
                      
                      {/* Peak Pricing Information */}
                      {peakPricingInfo && peakPricingInfo.isPeakHours && (
                        <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded-lg">
                          <p className="text-sm font-medium text-yellow-800">Peak Hours</p>
                          <p className="text-lg font-bold text-yellow-900">${peakPricingInfo.peakPrice}</p>
                          {peakPricingInfo.showBreakdown && (
                            <div className="text-xs text-yellow-700">
                              <p>Base: ${peakPricingInfo.basePrice}</p>
                              <p>Surcharge: +${peakPricingInfo.peakSurcharge}</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );

  const renderDateTimeSelection = () => {
    // Calculate minimum date based on same-day booking setting
    const today = new Date();
    const minDate = businessData?.settings?.booking_settings?.same_day_booking 
      ? today.toISOString().split('T')[0]  // Allow same day
      : new Date(today.getTime() + 24 * 60 * 60 * 1000).toISOString().split('T')[0]; // Next day only
    
    return (
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Pick a Date & Time</h2>
          <p className="text-gray-600">Choose when you&apos;d like your appointment</p>
          {!businessData?.settings?.booking_settings?.same_day_booking && (
            <p className="text-sm text-orange-600 mt-2 bg-orange-50 p-2 rounded-lg">
              ⏰ Same-day bookings are not available. Please select a future date.
            </p>
          )}
        </div>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              min={minDate}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        
        <div>
          <label className="text-sm font-medium text-gray-700 mb-2">Time</label>
          <select
            value={selectedTime}
            onChange={(e) => setSelectedTime(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Select a time</option>
            {(() => {
              const timeSlots = [
                { value: "09:00", label: "9:00 AM" },
                { value: "10:00", label: "10:00 AM" },
                { value: "11:00", label: "11:00 AM" },
                { value: "12:00", label: "12:00 PM" },
                { value: "13:00", label: "1:00 PM" },
                { value: "14:00", label: "2:00 PM" },
                { value: "15:00", label: "3:00 PM" },
                { value: "16:00", label: "4:00 PM" },
                { value: "17:00", label: "5:00 PM" }
              ];

              // If same-day booking is disabled and selected date is today, filter out past times
              if (!businessData?.settings?.booking_settings?.same_day_booking && selectedDate === today.toISOString().split('T')[0]) {
                const currentHour = today.getHours();
                return timeSlots.filter(slot => {
                  const slotHour = parseInt(slot.value.split(':')[0]);
                  return slotHour > currentHour;
                }).map(slot => (
                  <option key={slot.value} value={slot.value}>{slot.label}</option>
                ));
              }

              // Otherwise, show all time slots
              return timeSlots.map(slot => (
                <option key={slot.value} value={slot.value}>{slot.label}</option>
              ));
            })()}
          </select>
        </div>
      </div>
      
      <div className="flex justify-center">
        <button
          onClick={onDateTimeSelection}
          disabled={!selectedDate || !selectedTime}
          className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Continue
        </button>
      </div>
    </div>
    );
  };

  const renderDetailsForm = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Your Details</h2>
        <p className="text-gray-600">Please provide your contact information</p>
      </div>
      
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
          <input
            type="email"
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
          <input
            type="tel"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Any special requests or notes..."
          />
        </div>
      </div>
      
      <div className="flex justify-between pt-4">
        <button
          onClick={() => setBookingStep('datetime')}
          className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
        >
          Back
        </button>
        <button
          onClick={onDetailsSubmission}
          className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Book Appointment
        </button>
      </div>
    </div>
  );

  const renderWaitlistForm = () => {
    const waitlistEnabled = businessData?.settings?.booking_settings?.waitlist_enabled;
    const allowPreferredTimes = businessData?.settings?.booking_settings?.waitlist_allow_preferred_times;

    if (!waitlistEnabled) {
      return (
        <div className="text-center space-y-6">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
            <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Waitlist Not Available</h2>
            <p className="text-gray-600">The waitlist feature is not enabled for this business.</p>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="text-center">
          <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Join the Waitlist</h2>
          <p className="text-gray-600 mb-6">
            This time slot is currently full, but you can join our waitlist and we'll notify you when a spot becomes available.
          </p>
        </div>

        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-6">
          <div className="flex items-start">
            <svg className="w-5 h-5 text-purple-600 mr-2 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="text-sm text-purple-800">
              <p className="font-medium">How the waitlist works:</p>
              <ul className="mt-1 space-y-1">
                <li>• You'll be notified when a spot becomes available</li>
                <li>• You have 24 hours to respond to the notification</li>
                <li>• Your position is based on when you joined</li>
                <li>• You can specify your preferred times</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Service</label>
            <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-gray-900">
              {services.find(s => s.id === selectedService)?.name}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              placeholder="Enter your full name"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email Address *</label>
            <input
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              placeholder="Enter your email address"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
            <input
              type="tel"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              placeholder="Enter your phone number"
            />
          </div>

          {allowPreferredTimes && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Date</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Time</label>
                <input
                  type="time"
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Additional Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              rows={3}
              placeholder="Any special requests or notes..."
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              onClick={() => setBookingStep('datetime')}
              className="flex-1 px-4 py-3 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 font-medium transition-colors"
            >
              Back to Time Selection
            </button>
            <button
              onClick={() => onWaitlistJoin && onWaitlistJoin({
                serviceId: selectedService,
                serviceName: services.find(s => s.id === selectedService)?.name,
                customerName,
                customerEmail,
                customerPhone,
                preferredDate: selectedDate,
                preferredTime: selectedTime,
                notes
              })}
              disabled={!customerName || !customerEmail}
              className="flex-1 px-4 py-3 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 font-medium transition-colors disabled:opacity-50"
              style={{ backgroundColor: customColors.primary }}
            >
              Join Waitlist
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderConfirmation = () => {
    const isPending = bookingStatus === 'pending';
    
    return (
      <div className="text-center space-y-6">
        <div className={`w-16 h-16 ${isPending ? 'bg-yellow-100' : 'bg-green-100'} rounded-full flex items-center justify-center mx-auto`}>
          {isPending ? (
            <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          ) : (
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          )}
        </div>
        
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {isPending ? 'Booking Submitted!' : 'Booking Confirmed!'}
          </h2>
          <p className="text-gray-600">
            {isPending 
              ? `Your booking request has been sent to ${businessData?.name}. You'll receive a confirmation email once approved.`
              : `Thank you for booking with ${businessData?.name}. You'll receive a confirmation email shortly.`
            }
          </p>
        </div>

        {isPending && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 max-w-md mx-auto">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-yellow-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-yellow-800 text-sm font-medium">Awaiting Approval</p>
            </div>
            <p className="text-yellow-700 text-sm mt-1">
              This business requires manual approval for all bookings. You'll be notified once your appointment is confirmed.
            </p>
          </div>
        )}
        
        <div className="bg-gray-50 rounded-lg p-6 max-w-md mx-auto">
          <h3 className="font-semibold text-gray-900 mb-3">Booking Details</h3>
          <div className="text-left space-y-2 text-sm">
            <p><span className="font-medium">Service:</span> {services.find(s => s.id === selectedService)?.name}</p>
            <p><span className="font-medium">Date:</span> {selectedDate}</p>
            <p><span className="font-medium">Time:</span> {selectedTime}</p>
            <p><span className="font-medium">Name:</span> {customerName}</p>
            <p><span className="font-medium">Email:</span> {customerEmail}</p>
            <p><span className="font-medium">Phone:</span> {customerPhone}</p>
            {notes && <p><span className="font-medium">Notes:</span> {notes}</p>}
            <p><span className="font-medium">Status:</span> 
              <span className={`ml-1 px-2 py-1 rounded-full text-xs font-medium ${
                isPending 
                  ? 'bg-yellow-100 text-yellow-800' 
                  : 'bg-green-100 text-green-800'
              }`}>
                {isPending ? 'Pending Approval' : 'Confirmed'}
              </span>
            </p>
          </div>
        </div>

        {isPending && (
          <div className="text-sm text-gray-500 max-w-md mx-auto">
            <p>📧 Check your email for updates on your booking status.</p>
            <p className="mt-1">⏰ If you don't hear back within 24 hours, please contact {businessData?.name} directly.</p>
          </div>
        )}
      </div>
    );
  };

  switch (bookingStep) {
    case 'service':
      return renderServiceSelection();
    case 'datetime':
      return renderDateTimeSelection();
    case 'details':
      return renderDetailsForm();
    case 'waitlist':
      return renderWaitlistForm();
    case 'confirmation':
      return renderConfirmation();
    default:
      return null;
  }
}