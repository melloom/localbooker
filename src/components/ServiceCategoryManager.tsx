import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { contentValidation } from '@/lib/services/contentValidation';

interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration_minutes: number;
  is_active: boolean;
  category_id?: string | null;
}

interface Category {
  id: string;
  name: string;
  business_id: string;
  services: Service[];
}

interface ServiceCategoryManagerProps {
  businessId: string;
  onUpdate: () => void;
  changeActiveSection: (section: 'general' | 'booking' | 'notifications' | 'billing' | 'page-customization' | 'integrations' | 'security' | 'services') => void;
}

export default function ServiceCategoryManager({ businessId, onUpdate, changeActiveSection }: ServiceCategoryManagerProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newService, setNewService] = useState({
    name: '',
    description: '',
    price: 0,
    duration_minutes: 60,
    category_id: '' as string | null
  });
  const [editingService, setEditingService] = useState<string | null>(null);
  const [tableError, setTableError] = useState<string | null>(null);

  useEffect(() => {
    console.log('ServiceCategoryManager useEffect triggered with businessId:', businessId);
    console.log('Supabase client available:', !!supabase);
    console.log('Supabase client type:', typeof supabase);
    
          // Test database connection
      const testConnection = async () => {
        try {
          console.log('=== Database Connection Test Started ===');
          console.log('Business ID:', businessId);
          console.log('Supabase client object:', supabase);
          console.log('Supabase client methods available:', typeof supabase.from === 'function');
          console.log('Supabase client type:', typeof supabase);
          console.log('Environment check - NEXT_PUBLIC_SUPABASE_URL:', !!process.env.NEXT_PUBLIC_SUPABASE_URL);
          console.log('Environment check - NEXT_PUBLIC_SUPABASE_ANON_KEY:', !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
          
          // Test 1: Basic Supabase client functionality
          if (!supabase || typeof supabase.from !== 'function') {
            throw new Error('Supabase client is not properly initialized');
          }
          
          // Test 2: Try to connect to a basic table that should exist
          console.log('Testing connection to businesses table...');
          const { data: businessData, error: businessError } = await supabase
            .from('businesses')
            .select('id')
            .eq('id', businessId)
            .limit(1);
          
          console.log('Business table test result:', { data: businessData, error: businessError });
          
          if (businessError) {
            console.error('Business table access failed:', businessError);
            console.error('Error details:', {
              message: businessError.message,
              details: businessError.details,
              hint: businessError.hint,
              code: businessError.code
            });
            
            // Check if it's a permissions issue
            if (businessError.code === '42501') {
              console.error('Permission denied - check RLS policies');
            }
          } else {
            console.log('✅ Business table access successful');
          }
          
          // Test 3: Try to access service_categories table
          console.log('Testing connection to service_categories table...');
          const { data: categoryData, error: categoryError } = await supabase
            .from('service_categories')
            .select('id')
            .limit(1);
          
          console.log('Service categories test result:', { data: categoryData, error: categoryError });
          
          if (categoryError) {
            console.error('Service categories table access failed:', categoryError);
            console.error('Error details:', {
              message: categoryError.message,
              details: categoryError.details,
              hint: categoryError.hint,
              code: categoryError.code
            });
            
            // If the table doesn't exist, try to create it
            if (categoryError.code === '42P01') { // Table doesn't exist
              console.log('Table service_categories does not exist, attempting to create...');
              await ensureTablesExist();
            } else if (categoryError.code === '42501') {
              console.error('Permission denied for service_categories - check RLS policies');
            }
          } else {
            console.log('✅ Service categories table access successful');
          }
          
          // Test 4: Try to access services table
          console.log('Testing connection to services table...');
          const { data: serviceData, error: serviceError } = await supabase
            .from('services')
            .select('id')
            .limit(1);
          
          console.log('Services table test result:', { data: serviceData, error: serviceError });
          
          if (serviceError) {
            console.error('Services table access failed:', serviceError);
            console.error('Error details:', {
              message: serviceError.message,
              details: serviceError.details,
              hint: serviceError.hint,
              code: serviceError.code
            });
          } else {
            console.log('✅ Services table access successful');
          }
          
          console.log('=== Database Connection Test Completed ===');
          
        } catch (err) {
          console.error('❌ Database connection test exception:', err);
          console.error('Exception details:', {
            message: err instanceof Error ? err.message : 'Unknown error',
            name: err instanceof Error ? err.name : 'Unknown',
            stack: err instanceof Error ? err.stack : 'No stack trace'
          });
          
          // Check if it's a network/connection issue
          if (err instanceof Error) {
            if (err.message.includes('fetch')) {
              console.error('Network error - check internet connection and Supabase URL');
            } else if (err.message.includes('auth')) {
              console.error('Authentication error - check Supabase keys');
            }
          }
        }
      };
    
    testConnection();
    loadCategoriesAndServices();
  }, [businessId]);

  // Function to check if required tables exist
  const ensureTablesExist = async () => {
    try {
      console.log('Checking if required database tables exist...');
      
      // Since we can't create tables programmatically, just check if they exist
      const { data: categoriesTest, error: categoriesError } = await supabase
        .from('service_categories')
        .select('id')
        .limit(1);

      if (categoriesError) {
        console.error('❌ service_categories table not accessible:', categoriesError);
        setTableError('Database setup incomplete. Please run the database migration to create required tables.');
        return;
      }

      const { data: servicesTest, error: servicesError } = await supabase
        .from('services')
        .select('id')
        .limit(1);

      if (servicesError) {
        console.error('❌ services table not accessible:', servicesError);
        setTableError('Database setup incomplete. Please run the database migration to create required tables.');
        return;
      }

      console.log('✅ Required database tables are accessible');
      setTableError(null);

    } catch (error) {
      console.log('Database check failed:', error);
      setTableError('Unable to verify database setup. Please ensure required tables exist.');
    }
  };

  const loadCategoriesAndServices = async () => {
    try {
      setLoading(true);
      
      // Check if businessId is available
      if (!businessId) {
        console.log('No businessId provided, skipping data load');
        setCategories([]);
        setServices([]);
        return;
      }

      // Check if Supabase client is properly initialized
      if (!supabase) {
        console.error('Supabase client is not initialized');
        setCategories([]);
        setServices([]);
        return;
      }

      // Try to ensure tables exist
      await ensureTablesExist();

      console.log('Loading categories for businessId:', businessId);
      console.log('Supabase client:', supabase);

      // Load categories - with better error handling
      let categoriesData = [];
      try {
        const { data, error } = await supabase
          .from('service_categories')
          .select('*')
          .eq('business_id', businessId)
          .order('name');

        console.log('Categories query result:', { data, error });

        if (error) {
          console.error('Error loading categories:', error);
          console.error('Error details:', {
            message: (error as any).message,
            code: (error as any).code,
            details: (error as any).details,
            hint: (error as any).hint
          });
          
          // If table doesn't exist, we'll work with empty categories
          if (error.code === '42P01') { // Table doesn't exist
            console.log('service_categories table not found, starting with empty categories');
            setTableError('service_categories');
            categoriesData = [];
          } else {
            console.error('Database error:', error);
            return;
          }
        } else {
          categoriesData = data || [];
          console.log('Categories loaded successfully:', categoriesData);
        }
      } catch (error) {
        console.error('Exception loading categories:', error);
        console.error('Exception details:', {
          name: (error as any).name,
          message: (error as any).message,
          stack: (error as any).stack
        });
        categoriesData = [];
      }

      // Load services - with better error handling
      let servicesData = [];
      try {
        console.log('Loading services for businessId:', businessId);
        
        const { data, error } = await supabase
          .from('services')
          .select('*')
          .eq('business_id', businessId)
          .eq('is_active', true)
          .order('name');

        console.log('Services query result:', { data, error });

        if (error) {
          console.error('Error loading services:', error);
          console.error('Services error details:', {
            message: (error as any).message,
            code: (error as any).code,
            details: (error as any).details,
            hint: (error as any).hint
          });
          
          // If table doesn't exist, we'll work with empty services
          if (error.code === '42P01') { // Table doesn't exist
            console.log('services table not found, starting with empty services');
            servicesData = [];
          } else {
            console.error('Database error:', error);
            return;
          }
        } else {
          servicesData = data || [];
          console.log('Services loaded successfully:', servicesData);
        }
      } catch (error) {
        console.error('Exception loading services:', error);
        console.error('Services exception details:', {
          name: (error as any).name,
          message: (error as any).message,
          stack: (error as any).stack
        });
        servicesData = [];
      }

      // Group services by category
      const categoriesWithServices = categoriesData.map(category => ({
        ...category,
        services: servicesData.filter(service => service.category_id === category.id)
      }));

      setCategories(categoriesWithServices);
      setServices(servicesData);
    } catch (error) {
      console.error('Error loading data:', error);
      // Set empty state on error
      setCategories([]);
      setServices([]);
    } finally {
      setLoading(false);
    }
  };

  const createCategory = async () => {
    if (!newCategoryName.trim()) return;
    if (!businessId) {
      console.log('No business ID available. Please refresh the page and try again.');
      return;
    }

    try {
      const { data, error } = await supabase
        .from('service_categories')
        .insert({
          name: newCategoryName.trim(),
          business_id: businessId
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating category:', error);
        if (error.code === '42P01') {
          console.log('Service categories table not found. Please contact support to set up the required database tables.');
        } else {
          console.log('Failed to create category: ' + (error.message || 'Unknown error'));
        }
        return;
      }

      setNewCategoryName('');
      await loadCategoriesAndServices();
      onUpdate();
    } catch (error) {
      console.error('Error creating category:', error);
      console.log('Failed to create category. Please try again.');
    }
  };

  const deleteCategory = async (categoryId: string) => {
    if (!confirm('Are you sure you want to delete this category? All services in this category will become uncategorized.')) {
      return;
    }

    try {
      // First, remove category_id from all services in this category
      await supabase
        .from('services')
        .update({ category_id: null })
        .eq('category_id', categoryId);

      // Then delete the category
      const { error } = await supabase
        .from('service_categories')
        .delete()
        .eq('id', categoryId);

      if (error) {
        console.error('Error deleting category:', error);
        console.log('Failed to delete category');
        return;
      }

      await loadCategoriesAndServices();
      onUpdate();
    } catch (error) {
      console.error('Error deleting category:', error);
    }
  };

  const createService = async (categoryId: string) => {
    if (!newService.name.trim() || newService.price <= 0) {
      console.log('Please enter a service name and valid price');
      return;
    }

    // Validate service name
    try {
      const validationResult = await contentValidation.validateServiceName(
        newService.name.trim(), 
        businessId
      );

      if (!validationResult.isValid) {
        const errorMessage = validationResult.filterResult.reasons.join(", ");
        alert(`Service name contains inappropriate content: ${errorMessage}`);
        return;
      }

      if (validationResult.requiresModeration) {
        alert('Service name is under review and may be moderated');
      }
    } catch (error) {
      console.error('Error validating service name:', error);
      alert('Error validating service name. Please try again.');
      return;
    }

    // Validate service description if provided
    if (newService.description.trim()) {
      try {
        const validationResult = await contentValidation.validateServiceName(
          newService.description.trim(), 
          businessId
        );

        if (!validationResult.isValid) {
          const errorMessage = validationResult.filterResult.reasons.join(", ");
          alert(`Service description contains inappropriate content: ${errorMessage}`);
          return;
        }

        if (validationResult.requiresModeration) {
          alert('Service description is under review and may be moderated');
        }
      } catch (error) {
        console.error('Error validating service description:', error);
        alert('Error validating service description. Please try again.');
        return;
      }
    }

    try {
      const { data, error } = await supabase
        .from('services')
        .insert({
          name: newService.name.trim(),
          description: newService.description.trim(),
          price: newService.price,
          duration_minutes: newService.duration_minutes,
          business_id: businessId,
          category_id: categoryId,
          is_active: true
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating service:', error);
        console.log('Failed to create service');
        return;
      }

      // Reset form
      setNewService({
        name: '',
        description: '',
        price: 0,
        duration_minutes: 60,
        category_id: ''
      });

      await loadCategoriesAndServices();
      onUpdate();
    } catch (error) {
      console.error('Error creating service:', error);
    }
  };

  const updateService = async (serviceId: string, updates: Partial<Service>) => {
    try {
      const { error } = await supabase
        .from('services')
        .update(updates)
        .eq('id', serviceId);

      if (error) {
        console.error('Error updating service:', error);
        console.log('Failed to update service');
        return;
      }

      setEditingService(null);
      await loadCategoriesAndServices();
      onUpdate();
    } catch (error) {
      console.error('Error updating service:', error);
    }
  };

  const deleteService = async (serviceId: string) => {
    if (!confirm('Are you sure you want to delete this service?')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('services')
        .delete()
        .eq('id', serviceId);

      if (error) {
        console.error('Error deleting service:', error);
        console.log('Failed to delete service');
        return;
      }

      await loadCategoriesAndServices();
      onUpdate();
    } catch (error) {
      console.error('Error deleting service:', error);
    }
  };

  const toggleCategoryExpansion = (categoryId: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(categoryId)) {
      newExpanded.delete(categoryId);
    } else {
      newExpanded.add(categoryId);
    }
    setExpandedCategories(newExpanded);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Service Categories & Services</h3>
          <p className="text-sm text-gray-600">Organize your services into categories for better customer experience</p>
        </div>
      </div>



      {/* Database Connection Error Display */}
      {tableError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-medium text-red-800 mb-2">Database Connection Issue</h3>
              <p className="text-sm text-red-700 mb-3">
                {tableError === 'Database setup incomplete. Please run the database migration to create required tables.' 
                  ? 'The required database tables are not set up. Please run the database migration first.'
                  : 'Unable to access the service_categories table. This may be due to missing database setup or permissions.'
                }
              </p>
              <div className="space-y-2">
                <div className="text-xs text-red-600">
                  <strong>Required tables:</strong>
                  <br/>• <code className="bg-red-100 px-1 rounded">service_categories</code> - for organizing services
                  <br/>• <code className="bg-red-100 px-1 rounded">services</code> - for individual services
                </div>
                <div className="flex items-center space-x-2">
                  <a
                    href="/dev-setup"
                    className="inline-flex items-center px-3 py-2 border border-red-300 text-sm font-medium rounded-md text-red-700 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                  >
                    🔧 Go to Dev Setup
                  </a>
                  <span className="text-xs text-red-600">
                    or run: <code className="bg-red-100 px-1 rounded">npx supabase db push</code>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add New Category */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <h4 className="font-medium text-gray-900 mb-3">Add New Category</h4>
        <div className="flex space-x-3">
          <input
            type="text"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            placeholder="Category name (e.g., Massage, Consultation, Treatment)"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
          />
          <button
            onClick={createCategory}
            disabled={!newCategoryName.trim() || !!tableError}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Add Category
          </button>
        </div>
      </div>

      {/* Categories List */}
      <div className="space-y-4">
        {categories.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <p className="text-lg font-medium">
              {tableError ? 'Database setup required' : 'No categories yet'}
            </p>
            <p className="text-sm">
              {tableError 
                ? 'Please contact support to set up the required database tables'
                : 'Create your first category to start organizing services'
              }
            </p>
          </div>
        ) : (
          categories.map((category) => (
            <div key={category.id} className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              {/* Category Header */}
              <div className="flex items-center justify-between p-4 bg-gray-50">
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => toggleCategoryExpansion(category.id)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <svg 
                      className={`w-5 h-5 transition-transform ${expandedCategories.has(category.id) ? 'rotate-90' : ''}`} 
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                  <h4 className="font-medium text-gray-900">{category.name}</h4>
                  <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                    {category.services.length} services
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => toggleCategoryExpansion(category.id)}
                    className="inline-flex items-center px-3 py-1.5 text-sm font-medium bg-blue-50 text-blue-700 rounded-lg border border-blue-200 hover:bg-blue-100 hover:border-blue-300 transition-all duration-200 shadow-sm"
                  >
                    <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={expandedCategories.has(category.id) ? "M19 9l-7 7-7-7" : "M9 5l7 7-7 7"} />
                    </svg>
                    {expandedCategories.has(category.id) ? 'Hide' : 'Show'} Services
                  </button>
                  <button
                    onClick={() => deleteCategory(category.id)}
                    className="inline-flex items-center px-3 py-1.5 text-sm font-medium bg-red-50 text-red-700 rounded-lg border border-red-200 hover:bg-red-100 hover:border-red-300 transition-all duration-200 shadow-sm"
                  >
                    <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Delete Category
                  </button>
                </div>
              </div>

              {/* Category Content - Services */}
              {expandedCategories.has(category.id) && (
                <div className="p-4 border-t border-gray-200">
                  {/* Services List */}
                  <div className="space-y-3 mb-4">
                    {category.services.length === 0 ? (
                      <p className="text-sm text-gray-500 italic">No services in this category yet</p>
                    ) : (
                      category.services.map((service) => (
                        <div key={service.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          {editingService === service.id ? (
                            <div className="flex-1 flex items-center space-x-3">
                              <input
                                type="text"
                                value={newService.name}
                                onChange={(e) => setNewService({ ...newService, name: e.target.value })}
                                className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm text-black"
                                placeholder="Service name"
                              />
                              <input
                                type="number"
                                value={newService.price}
                                onChange={(e) => setNewService({ ...newService, price: parseFloat(e.target.value) || 0 })}
                                className="w-20 px-2 py-1 border border-gray-300 rounded text-sm text-black"
                                placeholder="Price"
                              />
                              <input
                                type="number"
                                value={newService.duration_minutes}
                                onChange={(e) => setNewService({ ...newService, duration_minutes: parseInt(e.target.value) || 60 })}
                                className="w-20 px-2 py-1 border border-gray-300 rounded text-sm text-black"
                                placeholder="Duration"
                              />
                              <button
                                onClick={() => updateService(service.id, {
                                  name: newService.name,
                                  price: newService.price,
                                  duration_minutes: newService.duration_minutes
                                })}
                                className="inline-flex items-center px-2.5 py-1 text-xs font-medium bg-green-600 text-white rounded-md hover:bg-green-700 transition-all duration-200 shadow-sm"
                              >
                                <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                Save
                              </button>
                              <button
                                onClick={() => setEditingService(null)}
                                className="inline-flex items-center px-2.5 py-1 text-xs font-medium bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-all duration-200 shadow-sm"
                              >
                                <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <>
                              <div className="flex-1">
                                <div className="font-medium text-gray-900">{service.name}</div>
                                <div className="text-sm text-gray-600">
                                  ${service.price} • {service.duration_minutes} min
                                  {service.description && ` • ${service.description}`}
                                </div>
                              </div>
                              <div className="flex items-center space-x-2">
                                <button
                                  onClick={() => {
                                    setEditingService(service.id);
                                    setNewService({
                                      name: service.name,
                                      description: service.description,
                                      price: service.price,
                                      duration_minutes: service.duration_minutes,
                                      category_id: service.category_id || ''
                                    });
                                  }}
                                  className="inline-flex items-center px-2.5 py-1 text-xs font-medium bg-blue-50 text-blue-700 rounded-md border border-blue-200 hover:bg-blue-100 hover:border-blue-300 transition-all duration-200 shadow-sm"
                                >
                                  <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                  </svg>
                                  Edit
                                </button>
                                <button
                                  onClick={() => deleteService(service.id)}
                                  className="inline-flex items-center px-2.5 py-1 text-xs font-medium bg-red-50 text-red-700 rounded-md border border-red-200 hover:bg-red-100 hover:border-red-300 transition-all duration-200 shadow-sm"
                                >
                                  <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.138A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                  </svg>
                                  Delete
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      ))
                    )}
                  </div>

                  {/* Add New Service Form */}
                  <div className="border-t border-gray-200 pt-4">
                    <h5 className="font-medium text-gray-900 mb-3">Add New Service to {category.name}</h5>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      <input
                        type="text"
                        value={newService.name}
                        onChange={(e) => setNewService({ ...newService, name: e.target.value })}
                        placeholder="Service name"
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
                      />
                      <input
                        type="text"
                        value={newService.description}
                        onChange={(e) => setNewService({ ...newService, description: e.target.value })}
                        placeholder="Description (optional)"
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
                      />
                      <input
                        type="number"
                        value={newService.price}
                        onChange={(e) => setNewService({ ...newService, price: parseFloat(e.target.value) || 0 })}
                        placeholder="Price"
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
                      />
                      <input
                        type="number"
                        value={newService.duration_minutes}
                        onChange={(e) => setNewService({ ...newService, duration_minutes: parseInt(e.target.value) || 60 })}
                        placeholder="Duration (minutes)"
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
                      />
                    </div>
                    <div className="mt-3">
                      <button
                        onClick={() => createService(category.id)}
                        disabled={!newService.name.trim() || newService.price <= 0}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Add Service to {category.name}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Uncategorized Services */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="flex items-center justify-between p-4 bg-yellow-50">
          <div className="flex items-center space-x-3">
            <h4 className="font-medium text-gray-900">Uncategorized Services</h4>
            <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
              {services.filter(s => !s.category_id).length} services
            </span>
          </div>
        </div>
        <div className="p-4">
          {services.filter(s => !s.category_id).length === 0 ? (
            <p className="text-sm text-gray-500 italic">All services are categorized</p>
          ) : (
            <div className="space-y-3">
              {services.filter(s => !s.category_id).map((service) => (
                <div key={service.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <div className="font-medium text-gray-900">{service.name}</div>
                    <div className="text-sm text-gray-600">
                      ${service.price} • {service.duration_minutes} min
                      {service.description && ` • ${service.description}`}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <select
                      value={service.category_id ?? ''}
                      onChange={(e) => updateService(service.id, { category_id: e.target.value || null })}
                      className="px-2 py-1 border border-gray-300 rounded text-sm text-black"
                    >
                      <option value="">Move to category...</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                    <button
                      onClick={() => deleteService(service.id)}
                      className="text-sm text-red-600 hover:text-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 