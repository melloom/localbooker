"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { useNotification } from "@/components/Notification";
import CustomersManagement from "@/components/CustomersManagement";
import BusinessSettings from "@/components/BusinessSettings";
import BookingsManagement from "@/components/BookingsManagement";
import ServiceCategoryManager from "@/components/ServiceCategoryManager";
import { contentValidation } from "@/lib/services/contentValidation";


// Service interface for the main component
interface Service {
  id?: string;
  name: string;
  description: string;
  price: number;
  duration_minutes: number;
  is_active: boolean;
}

interface Booking {
  id: string;
  customerName: string;
  service: string;
  date: string;
  time: string;
  status: "confirmed" | "pending" | "cancelled";
  amount: number;
}

interface RevenueData {
  month: string;
  revenue: number;
  bookings: number;
  growthPercentage: number;
  year: number;
}

export default function DashboardPage() {
  const { user, loading: authLoading, signOut } = useAuth();
  const router = useRouter();
  const { showNotification } = useNotification();
  const [activeTab, setActiveTab] = useState("overview");
  const [businessData, setBusinessData] = useState<any>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEditingBusiness, setIsEditingBusiness] = useState(false);
  const [editingBusinessData, setEditingBusinessData] = useState<any>(null);
  const [updatingBusiness, setUpdatingBusiness] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  
  // Services Management State
  const [services, setServices] = useState<Service[]>([]);
  const [isAddingService, setIsAddingService] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [newService, setNewService] = useState<Service>({
    name: '',
    description: '',
    price: 0,
    duration_minutes: 60,
    is_active: true
  });

  // Old notification state (can be removed later)
  const [showOldNotification, setShowOldNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [notificationType, setNotificationType] = useState<'success' | 'info' | 'warning'>('success');
  const [activeSettingsSection, setActiveSettingsSection] = useState<'general' | 'booking' | 'notifications' | 'billing' | 'page-customization' | 'integrations' | 'security' | 'services'>('page-customization');
  
  // Maintenance preview state
  const [showMaintenancePreview, setShowMaintenancePreview] = useState(false);

  // Custom notification function
  const showCustomNotification = () => {
    setNotificationMessage('🎨 Redirecting to Page Customization! You can now customize your template, add photos, and organize services by categories.');
    setNotificationType('success');
    setShowOldNotification(true);
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
      setShowOldNotification(false);
    }, 5000);
  };

  // Services Management Functions
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const handleDeleteService = async (serviceId: string | undefined) => {
    if (!serviceId) return;
    
    if (confirm('Are you sure you want to delete this service?')) {
      try {
        const { error } = await supabase
          .from('services')
          .delete()
          .eq('id', serviceId);

        if (error) {
          console.error('Error deleting service:', error);
          return;
        }

        setServices(services.filter(s => s.id !== serviceId));
      showNotification('Service deleted successfully!', 'success');
      } catch (error) {
        console.error('Error deleting service:', error);
      }
    }
  };

  const handleAddService = async () => {
    if (!newService.name.trim() || newService.price <= 0) {
      console.log('Please fill in all required fields and ensure price is greater than 0');
      return;
    }

    // Validate service name
    try {
      const validationResult = await contentValidation.validateServiceName(
        newService.name.trim(), 
        businessData.id
      );

      if (!validationResult.isValid) {
        const errorMessage = validationResult.filterResult.reasons.join(", ");
        showNotification(`Service name contains inappropriate content: ${errorMessage}`, 'error');
        return;
      }

      if (validationResult.requiresModeration) {
        showNotification('Service name is under review and may be moderated', 'warning');
      }
    } catch (error) {
      console.error('Error validating service name:', error);
      showNotification('Error validating service name', 'error');
      return;
    }

    try {
      const { data, error } = await supabase
        .from('services')
        .insert([{
          business_id: businessData.id,
          name: newService.name.trim(),
          description: newService.description.trim(),
          price: newService.price,
          duration_minutes: newService.duration_minutes,
          is_active: newService.is_active
        }])
        .select()
        .single();

      if (error) {
        console.error('Error adding service:', error);
        showNotification('Failed to add service', 'error');
        return;
      }

      setServices([...services, data]);
      setNewService({
        name: '',
        description: '',
        price: 0,
        duration_minutes: 60,
        is_active: true
      });
      setIsAddingService(false);
      showNotification('Service added successfully!', 'success');
    } catch (error) {
      console.error('Error adding service:', error);
      showNotification('Failed to add service', 'error');
    }
  };

  const handleUpdateService = async (service: Service) => {
    if (!service.id) return;

    try {
      const { error } = await supabase
        .from('services')
        .update({
          name: service.name.trim(),
          description: service.description.trim(),
          price: service.price,
          duration_minutes: service.duration_minutes,
          is_active: service.is_active
        })
        .eq('id', service.id);

      if (error) {
        console.error('Error updating service:', error);
        showNotification('Failed to update service', 'error');
        return;
      }

      setServices(services.map(s => s.id === service.id ? service : s));
      setEditingService(null);
      showNotification('Service updated successfully!', 'success');
    } catch (error) {
      console.error('Error updating service:', error);
      showNotification('Failed to update service', 'error');
    }
  };

  const normalizeServiceData = (service: any): Service => {
    // Handle services from registration (different field names)
    if (service.durationMinutes !== undefined) {
      return {
        id: service.id || `temp-${Date.now()}-${Math.random()}`,
        name: service.name || '',
        description: service.description || '',
        price: parseFloat(service.price) || 0,
        duration_minutes: parseInt(service.durationMinutes) || 60,
        is_active: service.is_active !== undefined ? service.is_active : true
      };
    }
    
    // Handle services from services table (standard format)
    return {
      id: service.id || `temp-${Date.now()}-${Math.random()}`,
      name: service.name || '',
      description: service.description || '',
      price: parseFloat(service.price) || 0,
      duration_minutes: parseInt(service.duration_minutes) || 60,
      is_active: service.is_active !== undefined ? service.is_active : true
    };
  };

  const fetchServices = async () => {
    if (!businessData) return;
    
    try {
      console.log('🔍 Fetching services for business:', businessData.id, businessData.name);
      console.log('🔍 Business services JSONB:', businessData.services);
      
      // First try to get services from the services table
      const { data: servicesTableData, error: servicesTableError } = await supabase
        .from('services')
        .select('*')
        .eq('business_id', businessData.id)
        .order('name');

      console.log('📊 Services table query result:', { data: servicesTableData, error: servicesTableError });

      // Also check if services exist in the business.services JSONB field
      const jsonbServices = businessData.services && Array.isArray(businessData.services) ? businessData.services : [];
      console.log('📊 JSONB services from business:', jsonbServices);

      if (servicesTableError) {
        console.error('❌ Error fetching from services table:', servicesTableError);
        // Fallback to business.services JSONB field
        if (jsonbServices.length > 0) {
          console.log('🔄 Using JSONB services from business data:', jsonbServices);
          setServices(jsonbServices);
        } else {
          setServices([]);
        }
      } else if (servicesTableData && servicesTableData.length > 0) {
        console.log('✅ Services loaded from services table:', servicesTableData);
        setServices(servicesTableData);
      } else if (jsonbServices.length > 0) {
        console.log('🔄 No services in table, using JSONB services:', jsonbServices);
        setServices(jsonbServices);
      } else {
        console.log('❌ No services found in either location');
        setServices([]);
      }
    } catch (error) {
      console.error('❌ Exception fetching services:', error);
      // Fallback to business.services JSONB field
      const jsonbServices = businessData.services && Array.isArray(businessData.services) ? businessData.services : [];
      if (jsonbServices.length > 0) {
        console.log('🔄 Using JSONB services from business data:', jsonbServices);
        setServices(jsonbServices);
      } else {
        setServices([]);
      }
    }
  };

  const fetchBookings = async () => {
    if (!businessData) return;
    
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .eq('business_id', businessData.id)
        .order('date', { ascending: false });

      if (error) {
        console.error('Error fetching bookings:', error);
        setBookings([]);
      } else {
        setBookings(data || []);
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
      setBookings([]);
    }
  };

  const fetchServicesForBusiness = async (business: any) => {
    try {
      console.log('🔍 Fetching services for business:', business.id, business.name);
      console.log('🔍 Business services JSONB:', business.services);
      
      // First try to get services from the services table
      const { data: servicesTableData, error: servicesTableError } = await supabase
        .from('services')
        .select('*')
        .eq('business_id', business.id)
        .order('name');

      console.log('📊 Services table query result:', { data: servicesTableData, error: servicesTableError });

      // Also check if services exist in the business.services JSONB field
      const jsonbServices = business.services && Array.isArray(business.services) ? business.services : [];
      console.log('📊 JSONB services from business:', jsonbServices);

      if (servicesTableError) {
        console.error('❌ Error fetching from services table:', servicesTableError);
        // Fallback to business.services JSONB field
        if (jsonbServices.length > 0) {
          console.log('🔄 Using JSONB services from business data:', jsonbServices);
          setServices(jsonbServices);
        } else {
          setServices([]);
        }
      } else if (servicesTableData && servicesTableData.length > 0) {
        console.log('✅ Services loaded from services table:', servicesTableData);
        setServices(servicesTableData);
      } else if (jsonbServices.length > 0) {
        console.log('🔄 No services in table, using JSONB services:', jsonbServices);
        setServices(jsonbServices);
      } else {
        console.log('❌ No services found in either location');
        setServices([]);
      }
    } catch (error) {
      console.error('❌ Exception fetching services:', error);
      // Fallback to business.services JSONB field
      const jsonbServices = business.services && Array.isArray(business.services) ? business.services : [];
      if (jsonbServices.length > 0) {
        console.log('🔄 Using JSONB services from business data:', jsonbServices);
        setServices(jsonbServices);
      } else {
        setServices([]);
      }
    }
  };

  const fetchBookingsForBusiness = async (business: any) => {
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .eq('business_id', business.id)
        .order('date', { ascending: false });

      if (error) {
        console.error('Error fetching bookings:', error);
        setBookings([]);
      } else {
        setBookings(data || []);
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
      setBookings([]);
    }
  };

  const toggleServiceStatus = async (service: Service) => {
    if (!service.id) return;

    try {
      const { error } = await supabase
        .from('services')
        .update({ is_active: !service.is_active })
        .eq('id', service.id);

      if (error) {
        console.error('Error updating service status:', error);
        console.log('Failed to update service status');
        return;
      }

      setServices(services.map(s => s.id === service.id ? { ...s, is_active: !s.is_active } : s));
    } catch (error) {
      console.error('Error updating service status:', error);
      alert('Failed to update service status');
    }
  };

  // Fetch business data on component mount
  useEffect(() => {
    const fetchBusinessData = async () => {
      if (!user) return;

      try {
        // Look for a business where the current user is the owner
        const { data: business, error: businessError } = await supabase
          .from('businesses')
          .select('*')
          .eq('owner_id', user.id)
          .single();

        if (businessError) {
          console.error('Error fetching business:', businessError);
          
          // If no business exists, create one for the user
          if (businessError.code === 'PGRST116') { // No rows returned
            console.log('No business found for user, creating one...');
            await createBusinessForUser();
            return;
          }
        } else if (business) {
          setBusinessData(business);
          setUserProfile({ user_id: user.id, business_id: business.id });
          
        // Fetch services and bookings for this business
        await fetchServicesForBusiness(business);
        await fetchBookingsForBusiness(business);
        }
      } catch (error) {
        console.error('Error fetching business data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user && !businessData) {
      fetchBusinessData();
    }
  }, [user, businessData]);

  // Debug: Log services changes
  useEffect(() => {
    console.log('🔍 Services state changed:', services.length, services);
  }, [services]);

  // Debug: Log business data changes
  useEffect(() => {
    console.log('🔍 Business data changed:', businessData?.id, businessData?.name);
  }, [businessData]);

  // Create a business for the current user if none exists
  const createBusinessForUser = async () => {
    if (!user) return;

    try {
      // Generate a unique slug based on user email
      const baseSlug = user.email?.split('@')[0]?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'business';
      let slug = baseSlug;
      let counter = 1;
      
      // Check if slug exists and generate a unique one
      while (true) {
        const { data: existing } = await supabase
          .from('businesses')
          .select('id')
          .eq('slug', slug)
          .single();
        
        if (!existing) break;
        slug = `${baseSlug}-${counter}`;
        counter++;
      }

      const newBusiness = {
        owner_id: user.id,
        name: user.email?.split('@')[0] || 'My Business',
        slug: slug,
        email: user.email,
        services: [],
        available_hours: {
          mon: { open: "09:00", close: "17:00" },
          tue: { open: "09:00", close: "17:00" },
          wed: { open: "09:00", close: "17:00" },
          thu: { open: "09:00", close: "17:00" },
          fri: { open: "09:00", close: "17:00" },
          sat: null,
          sun: null
        },
        timezone: 'UTC'
      };

      const { data: createdBusiness, error: createError } = await supabase
        .from('businesses')
        .insert([newBusiness])
        .select()
        .single();

      if (createError) {
        console.error('Error creating business:', createError);
        console.log('Failed to create business account. Please try again.');
        return;
      }

      if (createdBusiness) {
        setBusinessData(createdBusiness);
        setUserProfile({ user_id: user.id, business_id: createdBusiness.id });
        console.log('Business created successfully:', createdBusiness);
        
        // Fetch services and bookings for the new business
        await fetchServicesForBusiness(createdBusiness);
        await fetchBookingsForBusiness(createdBusiness);
      }
    } catch (error) {
      console.error('Error creating business:', error);
      alert('Failed to create business account. Please try again.');
    }
  };

  // Handle business data updates
  const handleBusinessUpdate = async (updatedData: any) => {
    if (!businessData?.id) return;

    setUpdatingBusiness(true);
    try {
      console.log('Updating business with data:', updatedData);
      
      const { error } = await supabase
        .from('businesses')
        .update(updatedData)
        .eq('id', businessData.id);

      if (error) {
        console.error('Error updating business:', error);
        console.error('Error details:', JSON.stringify(error, null, 2));
        
        // Provide more specific error messages
        let errorMessage = 'Failed to update business information';
        if (error.message) {
          errorMessage += `: ${error.message}`;
        } else if (error.details) {
          errorMessage += `: ${error.details}`;
        } else if (error.hint) {
          errorMessage += `: ${error.hint}`;
        }
        
        // Check for common database schema issues
        if (error.message && error.message.includes('column') && error.message.includes('does not exist')) {
          errorMessage = 'Database schema issue detected. Please run the database migration script to add missing columns.';
          console.error('🔴 DATABASE SCHEMA ISSUE: Missing columns detected. Run the SQL migration script.');
        }
        
        console.log(errorMessage);
        showNotification(errorMessage, 'error');
        return;
      }

      console.log('Business updated successfully');
      setBusinessData(updatedData);
      setLastUpdated(new Date());
      showNotification('Business information updated successfully!', 'success');
    } catch (error) {
      console.error('Exception updating business:', error);
      console.error('Error details:', JSON.stringify(error, null, 2));
      
      let errorMessage = 'Failed to update business information';
      if (error instanceof Error) {
        errorMessage += `: ${error.message}`;
      }
      
      console.log(errorMessage);
      showNotification(errorMessage, 'error');
    } finally {
      setUpdatingBusiness(false);
    }
  };

  // Handle settings section change
  const changeActiveSection = (section: 'general' | 'booking' | 'notifications' | 'billing' | 'page-customization' | 'integrations' | 'security' | 'services') => {
    setActiveSettingsSection(section);
  };

  // Handle sign out
  const handleSignOut = async () => {
    try {
      await signOut();
      router.push('/');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  // Loading state
  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // No user or business data - redirect to home
  if (!user || !businessData) {
    // Use useEffect to redirect to avoid showing access denied message
    React.useEffect(() => {
      if (!authLoading) {
        router.push('/');
      }
    }, [authLoading, router]);
    
    // Show loading while redirecting (don't show access denied during logout)
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Redirecting to home...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
          <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
              <span className="ml-3 px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                {businessData.name}
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                Welcome, {userProfile?.full_name || user.email}
              </span>
              <button
                onClick={handleSignOut}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation Tabs */}
        <div className="mb-8">
          <nav className="flex space-x-8 border-b border-gray-200">
            {[
              { id: 'overview', label: 'Overview', icon: '📊' },
              { id: 'services', label: 'Services', icon: '🔧' },
              { id: 'bookings', label: 'Bookings', icon: '📅' },
              { id: 'customers', label: 'Customers', icon: '👥' },
              { id: 'my-page', label: 'My Page', icon: '🌐' },
              { id: 'settings', label: 'Settings', icon: '⚙️' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>
            </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Welcome Section */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="text-center">
                <h2 className="text-3xl font-bold text-gray-900 mb-4">
                  Welcome back, {userProfile?.full_name || 'Business Owner'}! 👋
                </h2>
                <p className="text-lg text-gray-600 mb-6">
                  Here's what's happening with your business today
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-6 text-white">
                    <div className="text-center">
                      <div className="text-3xl font-bold">{services.length}</div>
                      <div className="text-blue-100">Total Services</div>
            </div>
          </div>
                  <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-6 text-white">
                    <div className="text-center">
                      <div className="text-3xl font-bold">{bookings.length}</div>
                      <div className="text-green-100">Total Bookings</div>
        </div>
            </div>
                  <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-6 text-white">
                    <div className="text-center">
                      <div className="text-3xl font-bold">
                        ${services.reduce((sum, service) => sum + service.price, 0).toFixed(2)}
            </div>
                      <div className="text-purple-100">Total Value</div>
          </div>
        </div>
      </div>
          </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
                  onClick={() => setActiveTab('services')}
                  className="p-4 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors text-left"
                >
                  <div className="text-2xl mb-2">🔧</div>
                  <div className="font-medium text-blue-900">Manage Services</div>
                  <div className="text-sm text-blue-600">Add, edit, or remove services</div>
          </button>
            <button
                  onClick={() => setActiveTab('bookings')}
                  className="p-4 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors text-left"
                >
                  <div className="text-2xl mb-2">📅</div>
                  <div className="font-medium text-green-900">View Bookings</div>
                  <div className="text-sm text-green-600">Check upcoming appointments</div>
            </button>
            <button
                  onClick={() => setActiveTab('customers')}
                  className="p-4 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 transition-colors text-left"
                >
                  <div className="text-2xl mb-2">👥</div>
                  <div className="font-medium text-purple-900">Customer List</div>
                  <div className="text-sm text-purple-600">Manage your customers</div>
            </button>
            <button
                  onClick={() => setActiveTab('settings')}
                  className="p-4 bg-orange-50 border border-orange-200 rounded-lg hover:bg-orange-100 transition-colors text-left"
                >
                  <div className="text-2xl mb-2">⚙️</div>
                  <div className="font-medium text-orange-900">Settings</div>
                  <div className="text-sm text-orange-600">Configure your business</div>
            </button>
          </div>
        </div>

            {/* Your Booking Page Link */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">🌐 Your Booking Page</h3>
                  <p className="text-sm text-gray-600">Share this link with your customers so they can book appointments</p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    businessData?.page_enabled 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {businessData?.page_enabled ? '🟢 Live' : '🔴 Maintenance'}
                  </span>
                </div>
              </div>
              
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-700 mb-1">Your Public URL:</p>
                    <div className="flex items-center space-x-2">
                      <code className="bg-white px-3 py-2 rounded border text-sm font-mono text-gray-800 flex-1">
                        {typeof window !== 'undefined' ? `${window.location.origin}/book/${businessData?.slug}` : `/book/${businessData?.slug}`}
                      </code>
                      <button
                        onClick={() => {
                          const url = `${window.location.origin}/book/${businessData?.slug}`;
                          navigator.clipboard.writeText(url);
                          showNotification('Booking page URL copied to clipboard!', 'success');
                        }}
                        className="px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-sm font-medium"
                      >
                        📋 Copy
                      </button>
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 flex items-center space-x-3">
                  <a
                    href={`/book/${businessData?.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors text-sm font-medium"
                  >
                    👀 View Page
                  </a>
                  <a
                    href={`/book/${businessData?.slug}?preview=true`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-sm font-medium"
                  >
                    🔍 Preview Mode
                  </a>
                  <button
                    onClick={() => setActiveTab('settings')}
                    className="px-3 py-2 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors text-sm font-medium"
                  >
                    ⚙️ Customize
                  </button>
                </div>
                
                <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center space-x-2 text-sm text-blue-800">
                    <span>💡</span>
                    <span>
                      <strong>Current Status:</strong> {businessData?.page_enabled ? 'Your page is LIVE and customers can book appointments' : 'Your page is in MAINTENANCE MODE - customers will see a maintenance message'}
                    </span>
                  </div>
                </div>
                
                <div className="mt-3 text-xs text-gray-500">
                  <p>💡 <strong>Tip:</strong> Share this link on your website, social media, or business cards to let customers book appointments directly.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'services' && (
          <div className="space-y-6">
            {/* Services Header */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Services Management</h2>
                  <p className="text-gray-600 mt-1">Manage your business services, pricing, and availability</p>
              </div>
                <button
                  onClick={() => setIsAddingService(true)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  ➕ Add New Service
                </button>
            </div>
                    </div>
                    
            {/* Service Category Manager */}
            <ServiceCategoryManager 
              businessId={businessData?.id || ''}
              onUpdate={() => fetchServices()}
              changeActiveSection={changeActiveSection}
            />

            {/* Quick Add Service Section */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Add Service</h3>
              <p className="text-gray-600 mb-4">
                Need to add a service quickly? Use the form below or go to the Services tab for advanced management.
              </p>
                <button
                  onClick={() => setIsAddingService(true)}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                🚀 Quick Add Service
                </button>
                      </div>
                      </div>
        )}

        {activeTab === 'bookings' && (
          <BookingsManagement 
            businessData={businessData}
          />
        )}

        {activeTab === 'customers' && (
          <CustomersManagement 
            businessData={businessData}
            onCustomerUpdate={() => {}}
          />
        )}

        {activeTab === 'my-page' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">My Public Page</h2>
                  <p className="text-gray-600 mt-1">This is what your customers see when they visit your booking page</p>
            </div>
                <div className="flex space-x-3">
                  <button
                    onClick={() => {
                      if (businessData?.page_enabled) {
                        // If page is enabled, open the actual page
                        window.open(`/book/${businessData?.slug}`, '_blank');
                      } else {
                        // If page is disabled, show maintenance preview
                        setShowMaintenancePreview(true);
                      }
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    🌐 View My Page
                  </button>
                  <button
                    onClick={() => setActiveTab('settings')}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    ⚙️ Customize Page
                  </button>
                </div>
                    </div>
                    
              {/* Page Preview */}
              <div className="border border-gray-200 rounded-lg p-6 bg-gray-50">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Page Preview</h3>
                  <div className="flex items-center space-x-2">
                    <a
                      href={`/book/${businessData?.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                      Open in New Tab
                    </a>
                    <button
                      onClick={() => window.open(`/book/${businessData?.slug}?preview=true`, '_blank')}
                      className="inline-flex items-center px-3 py-1.5 text-sm bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                    >
                      <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      Preview Mode
                    </button>
                  </div>
                </div>
                
                {/* Live Page Preview iframe */}
                {businessData?.slug ? (
                  <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                    <div className="bg-gray-100 px-4 py-2 border-b border-gray-200 flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                        <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      </div>
                      <div className="text-xs text-gray-500 font-mono">
                        {businessData.slug}.yourdomain.com
                      </div>
                    </div>
                    <div className="relative">
                      <iframe
                        src={`/book/${businessData.slug}?preview=true`}
                        className="w-full h-96 border-0"
                        title="Page Preview"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent pointer-events-none opacity-0 hover:opacity-100 transition-opacity duration-300"></div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white rounded-lg p-8 border border-gray-200 text-center">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <h4 className="text-lg font-medium text-gray-900 mb-2">No Page Preview Available</h4>
                    <p className="text-gray-600 mb-4">Set up your business page first to see a live preview</p>
                    <button
                      onClick={() => setActiveTab('settings')}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Set Up Page
                    </button>
                  </div>
                )}
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-blue-600">{services.length}</div>
                  <div className="text-blue-800 text-sm">Services Available</div>
                </div>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-green-600">{businessData?.available_hours ? 'Yes' : 'No'}</div>
                  <div className="text-green-800 text-sm">Hours Set</div>
                </div>
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-purple-600">{businessData?.page_title || businessData?.page_description || businessData?.page_welcome_message ? 'Yes' : 'No'}</div>
                  <div className="text-purple-800 text-sm">Page Customized</div>
                    </div>
                  </div>
                  
              {/* Action Items */}
              <div className="mt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button
                    onClick={() => setActiveTab('settings')}
                    className="p-4 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors text-left"
                  >
                    <div className="text-2xl mb-2">✏️</div>
                    <div className="font-medium text-blue-900">Customize Page</div>
                    <div className="text-sm text-blue-600">Add title, description, and welcome message</div>
                    </button>
                    <button
                    onClick={() => setActiveTab('services')}
                    className="p-4 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors text-left"
                  >
                    <div className="text-2xl mb-2">🛠️</div>
                    <div className="font-medium text-green-900">Manage Services</div>
                    <div className="text-sm text-green-600">Add or edit services customers can book</div>
                    </button>
                  </div>
                </div>
              </div>
        </div>
        )}

        {activeTab === 'settings' && (
          <BusinessSettings 
            businessData={businessData}
            onBusinessUpdate={handleBusinessUpdate}
            initialSection={activeSettingsSection}
          />
        )}


      </main>

      {/* Add Service Modal */}
      {isAddingService && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                    <span className="text-white text-xl">✨</span>
                  </div>
                  <h3 className="text-xl font-bold text-white">Add New Service</h3>
                </div>
                <button
                  onClick={() => setIsAddingService(false)}
                  className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition-colors"
                >
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Form Content */}
            <div className="p-6 space-y-5">
              {/* Service Name */}
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2">
                  Service Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={newService.name}
                  onChange={(e) => setNewService({...newService, name: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-gray-50 hover:bg-white transition-all duration-200"
                  placeholder="e.g., Haircut, Massage, Consultation"
                />
              </div>
              
              {/* Description */}
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2">Description</label>
                <textarea
                  value={newService.description}
                  onChange={(e) => setNewService({...newService, description: e.target.value})}
                  rows={3}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-gray-50 hover:bg-white transition-all duration-200 resize-none"
                  placeholder="Describe what this service includes..."
                />
              </div>
              
              {/* Price and Duration Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-2">
                    Price <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 font-medium">$</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={newService.price}
                      onChange={(e) => setNewService({...newService, price: parseFloat(e.target.value) || 0})}
                      className="w-full pl-8 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-gray-50 hover:bg-white transition-all duration-200"
                      placeholder="0.00"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-2">
                    Duration <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="15"
                      step="15"
                      value={newService.duration_minutes}
                      onChange={(e) => setNewService({...newService, duration_minutes: parseInt(e.target.value) || 60})}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-gray-50 hover:bg-white transition-all duration-200"
                      placeholder="60"
                    />
                    <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm font-medium">min</span>
                  </div>
                </div>
              </div>
              
              {/* Active Status */}
              <div className="flex items-center p-4 bg-green-50 rounded-xl border border-green-200">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={newService.is_active}
                  onChange={(e) => setNewService({...newService, is_active: e.target.checked})}
                  className="h-5 w-5 text-green-600 focus:ring-green-500 border-green-300 rounded-lg"
                />
                <label htmlFor="is_active" className="ml-3 block text-sm font-medium text-green-800">
                  Service is active and available for booking
                </label>
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end space-x-3">
              <button
                onClick={() => setIsAddingService(false)}
                className="px-6 py-3 text-gray-700 bg-white border-2 border-gray-300 rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleAddService}
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                ✨ Add Service
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Service Modal */}
      {editingService && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Edit Service</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Service Name *</label>
                  <input
                    type="text"
                    value={editingService.name}
                    onChange={(e) => setEditingService({...editingService, name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={editingService.description}
                    onChange={(e) => setEditingService({...editingService, description: e.target.value})}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Price ($) *</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={editingService.price}
                      onChange={(e) => setEditingService({...editingService, price: parseFloat(e.target.value) || 0})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Duration (minutes) *</label>
                    <input
                      type="number"
                      min="15"
                      step="15"
                      value={editingService.duration_minutes}
                      onChange={(e) => setEditingService({...editingService, duration_minutes: parseInt(e.target.value) || 60})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
                    />
                  </div>
                </div>
                
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="edit_is_active"
                    checked={editingService.is_active}
                    onChange={(e) => setEditingService({...editingService, is_active: e.target.checked})}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="edit_is_active" className="ml-2 block text-sm text-gray-900">
                    Service is active and available for booking
                  </label>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setEditingService(null)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    handleUpdateService(editingService);
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Update Service
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Maintenance Preview Modal */}
      {showMaintenancePreview && (
        <div className="fixed inset-0 bg-black bg-opacity-60 overflow-y-auto h-full w-full z-50 backdrop-blur-sm">
          <div className="relative top-10 mx-auto p-6 border-0 w-full max-w-5xl shadow-2xl rounded-2xl bg-gradient-to-br from-white via-gray-50 to-white">
            <div className="relative">
              {/* Close Button */}
              <button
                onClick={() => setShowMaintenancePreview(false)}
                className="absolute top-0 right-0 z-10 w-10 h-10 bg-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center text-gray-400 hover:text-gray-600 border border-gray-200"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              {/* Header */}
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full shadow-lg mb-6">
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                </div>
                
                <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent mb-3">
                  {businessData?.name || 'Your Business'}
                </h1>
                
                <div className="w-24 h-1 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full mx-auto"></div>
              </div>
              
              {/* Main Content */}
              <div className="max-w-4xl mx-auto">
                {/* Maintenance Message */}
                <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-8 mb-8 border border-amber-200 shadow-lg">
                  <div className="text-center">
                    <h2 className="text-2xl font-semibold text-amber-800 mb-4">🚧 Under Maintenance</h2>
                    <p className="text-lg text-amber-700 leading-relaxed max-w-3xl mx-auto">
                      {businessData?.maintenance_message || 'We\'re currently updating our booking system to serve you better. Please check back soon or contact us directly for immediate assistance.'}
                    </p>
                  </div>
                </div>
                
                {/* Contact Information Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  {/* Contact Card */}
                  <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300">
                    <div className="flex items-center mb-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                        <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                      </div>
                      <h3 className="text-xl font-semibold text-gray-800">Contact Us</h3>
                    </div>
                    <div className="space-y-3">
                      {businessData?.phone && (
                        <div className="flex items-center text-gray-700">
                          <span className="text-blue-500 mr-3">📱</span>
                          <span className="font-medium">{businessData.phone}</span>
                        </div>
                      )}
                      {businessData?.email && (
                        <div className="flex items-center text-gray-700">
                          <span className="text-blue-500 mr-3">✉️</span>
                          <span className="font-medium">{businessData.email}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Location Card */}
                  <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300">
                    <div className="flex items-center mb-4">
                      <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mr-4">
                        <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                      <h3 className="text-xl font-semibold text-gray-800">Visit Us</h3>
                    </div>
                    <div className="space-y-3">
                      {businessData?.address && (
                        <div className="flex items-start text-gray-700">
                          <span className="text-green-500 mr-3 mt-1">📍</span>
                          <span className="font-medium">{businessData.address}</span>
                        </div>
                      )}
                      {businessData?.website && (
                        <div className="flex items-center text-gray-700">
                          <span className="text-green-500 mr-3">🌐</span>
                          <a 
                            href={businessData.website} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="font-medium text-blue-600 hover:text-blue-800 transition-colors underline"
                          >
                            Visit Website
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Help Section */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-200 shadow-lg">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <h3 className="text-xl font-semibold text-blue-800 mb-2">Need Help?</h3>
                    <p className="text-blue-700 mb-4">
                      To enable your booking page, go to Settings → Page Customization and turn on "Page Enabled"
                    </p>
                    <button
                      onClick={() => {
                        setShowMaintenancePreview(false);
                        setActiveTab('settings');
                      }}
                      className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl font-medium"
                    >
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      ⚙️ Go to Page Settings
                    </button>
                  </div>
                </div>
              </div>
              
              {/* Footer */}
              <div className="text-center mt-8 pt-6 border-t border-gray-200">
                <p className="text-sm text-gray-500">
                  We appreciate your patience while we improve our services! 🚀
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notification Toast */}
              {showOldNotification && (
        <div className="fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg transition-all duration-300 bg-green-500 text-white">
          <div className="flex items-center space-x-2">
            <span className="text-lg">✅</span>
            <span>{notificationMessage}</span>
                <button
                  onClick={() => setShowOldNotification(false)}
              className="ml-2 text-white/80 hover:text-white"
            >
              ×
                </button>
          </div>
        </div>
      )}
    </div>
  );
} 