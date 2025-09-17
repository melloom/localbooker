import React, { useState } from 'react';
import Link from 'next/link';

interface PageCustomizationSettingsProps {
  businessData: any;
  onBusinessUpdate: (updatedData: any) => void;
  changeActiveSection: (section: 'general' | 'booking' | 'notifications' | 'billing' | 'page-customization' | 'integrations' | 'security' | 'services', subSection?: string) => void;
}

// Toast notification component
const Toast = ({ message, type, onClose }: { message: string; type: 'success' | 'error'; onClose: () => void }) => {
  React.useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg transition-all duration-300 ${
      type === 'success' 
        ? 'bg-green-500 text-white' 
        : 'bg-red-500 text-white'
    }`}>
      <div className="flex items-center space-x-2">
        <span className="text-lg">
          {type === 'success' ? '✅' : '❌'}
        </span>
        <span>{message}</span>
        <button
          onClick={onClose}
          className="ml-2 text-white/80 hover:text-white"
        >
          ×
        </button>
      </div>
    </div>
  );
};

export default function PageCustomizationSettings({ businessData, onBusinessUpdate, changeActiveSection }: PageCustomizationSettingsProps) {
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [skippedItems, setSkippedItems] = useState<Set<string>>(new Set(businessData?.skipped_customization_items || []));


  // Add custom CSS for hover effects
  React.useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      .hover\\:bg-blue-25:hover {
        background-color: #eff6ff;
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  // Debug logging
  console.log('PageCustomizationSettings rendered with businessData:', businessData);
  console.log('page_enabled value:', businessData?.page_enabled);
  console.log('page_enabled type:', typeof businessData?.page_enabled);

  // Function to show notification
  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type });
  };

  // Function to hide notification
  const hideNotification = () => {
    setNotification(null);
  };

  // Function to skip a customization item
  const skipItem = (itemKey: string) => {
    const newSkippedItems = new Set(skippedItems);
    newSkippedItems.add(itemKey);
    setSkippedItems(newSkippedItems);
    
    // Update business data with skipped items
    onBusinessUpdate({ 
      ...businessData, 
      skipped_customization_items: Array.from(newSkippedItems) 
    });
    
    showNotification(`"${itemKey}" marked as skipped`, 'success');
  };

  // Function to unskip a customization item
  const unskipItem = (itemKey: string) => {
    const newSkippedItems = new Set(skippedItems);
    newSkippedItems.delete(itemKey);
    setSkippedItems(newSkippedItems);
    
    // Update business data with skipped items
    onBusinessUpdate({ 
      ...businessData, 
      skipped_customization_items: Array.from(newSkippedItems) 
    });
    
    showNotification(`"${itemKey}" unmarked as skipped`, 'success');
  };

  // Function to check if an item is skipped
  const isItemSkipped = (itemKey: string) => skippedItems.has(itemKey);

  // Function to check if page is ready to be published
  const checkIfPageIsReady = () => {
    // Page is ready if user has either:
    // 1. Selected a custom template (not minimal)
    // 2. Added custom page content (title, description, or welcome message)
    // 3. Added custom photo
    // 4. Added service categories
    
    const hasCustomTemplate = businessData?.page_template && businessData.page_template !== 'minimal';
    const hasCustomContent = businessData?.page_title || businessData?.page_description || businessData?.page_welcome_message;
    const hasCustomPhoto = businessData?.page_header_photo;
    const hasCategories = businessData?.page_categories && businessData.page_categories.length > 0;
    
    return hasCustomTemplate || hasCustomContent || hasCustomPhoto || hasCategories;
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center pb-6 border-b border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Page Customization</h2>
        <p className="text-gray-600">Customize your public booking page template, content, and publishing settings</p>
      </div>



      {/* Public Page Management Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        {/* Page Status and Preview Controls */}
        <div className="mb-6 space-y-3">
          {/* Status indicator */}
          <div className={`p-3 rounded-lg border ${
            businessData?.page_enabled 
              ? 'bg-green-50 border-green-200' 
              : 'bg-red-50 border-red-200'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className={`w-3 h-3 rounded-full ${
                  businessData?.page_enabled ? 'bg-green-500' : 'bg-red-500'
                }`}></span>
                <span className={`font-medium ${
                  businessData?.page_enabled ? 'text-green-800' : 'text-red-800'
                }`}>
                  {businessData?.page_enabled ? '🟢 Page is LIVE' : '🔴 Page is in MAINTENANCE MODE'}
                </span>
              </div>
              <div className="text-sm text-gray-600">
                {businessData?.page_enabled 
                  ? 'Customers can see and book on your page' 
                  : 'Only you can see the page (customers see maintenance message)'
                }
              </div>
            </div>
          </div>

          {/* Preview mode controls */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium text-blue-900 mb-1">👁️ Preview Mode</h4>
                <p className="text-sm text-blue-700">
                  Preview your page even when it's in maintenance mode
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <a
                  href={`/book/${businessData?.slug}?preview=true`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  🔍 Preview Page
                </a>
                <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded">
                  Opens in new tab
                </span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-blue-500 rounded-lg flex items-center justify-center mr-3">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Public Booking Page</h3>
              <p className="text-sm text-gray-600">Control whether your booking page is live or in maintenance mode</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              businessData?.page_enabled 
                ? 'bg-green-100 text-green-800' 
                : 'bg-yellow-100 text-yellow-800'
            }`}>
              {businessData?.page_enabled ? 'Live' : 'Maintenance Mode'}
            </span>
            
                <button
              onClick={() => onBusinessUpdate({ ...businessData, page_enabled: !businessData?.page_enabled })}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              businessData?.page_enabled 
                  ? 'bg-red-100 text-red-700 hover:bg-red-200 border border-red-200'
                  : 'bg-green-100 text-green-700 hover:bg-green-200 border border-green-200'
              }`}
            >
              {businessData?.page_enabled ? 'Disable Page' : 'Enable Page'}
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h4 className="font-medium text-gray-900 mb-1">Page Enabled</h4>
            <p className="text-sm text-gray-600">Shows your public booking page to customers</p>
          </div>
          
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L5.636 5.636" />
              </svg>
            </div>
            <h4 className="font-medium text-gray-900 mb-1">Page Disabled</h4>
            <p className="text-sm text-gray-600">Shows maintenance page with contact information</p>
          </div>
        </div>

        {/* Maintenance Mode Settings */}
        {!businessData?.page_enabled && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center mr-3">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <div>
                <h4 className="font-medium text-yellow-900">Maintenance Mode Settings</h4>
                <p className="text-sm text-yellow-700">Customize what customers see when your page is disabled</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-yellow-800 mb-2">
                  Maintenance Message
                </label>
                <textarea
                  value={businessData?.maintenance_message || 'This booking page is currently under maintenance. Please check back later or contact us directly.'}
                  onChange={(e) => onBusinessUpdate({ ...businessData, maintenance_message: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-yellow-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 text-black"
                  placeholder="Enter a message to show customers when the page is disabled..."
                />
                <p className="text-xs text-yellow-600 mt-1">
                  This message will be displayed to customers when they visit your disabled page
                </p>
              </div>
              
              <div className="flex items-center space-x-3">
                <a
                  href={`/book/${businessData?.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors text-sm font-medium"
                >
                  👀 Preview Maintenance Page
                </a>
                <span className="text-xs text-yellow-600">
                  See exactly what customers see when page is disabled
                </span>
              </div>
              
              <div className="flex items-center space-x-3">
                <a
                  href={`/book/${businessData?.slug}?preview=true`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                >
                  🔍 Preview Live Page
                </a>
                <span className="text-xs text-blue-600">
                  Preview the page as if it were enabled
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Enhanced Customization Checklist */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mt-6">
          <h4 className="font-medium text-gray-900 mb-4">Enhanced Customization Checklist</h4>
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                businessData?.page_template && businessData.page_template !== 'minimal' 
                  ? 'bg-green-100 text-green-600' 
                  : 'bg-gray-100 text-gray-400'
              }`}>
                {businessData?.page_template && businessData.page_template !== 'minimal' ? '✓' : '○'}
              </div>
              <span className={`text-sm ${
                businessData?.page_template && businessData.page_template !== 'minimal' 
                  ? 'text-green-700 font-medium' 
                  : 'text-gray-500'
              }`}>
                Choose a custom template (Modern or Elegant)
              </span>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                businessData?.page_title || businessData?.page_description || businessData?.page_welcome_message || 
                isItemSkipped('page_title') || isItemSkipped('page_description') || isItemSkipped('page_welcome_message')
                  ? 'bg-green-100 text-green-600' 
                  : 'bg-gray-100 text-gray-400'
              }`}>
                {businessData?.page_title || businessData?.page_description || businessData?.page_welcome_message || 
                 isItemSkipped('page_title') || isItemSkipped('page_description') || isItemSkipped('page_welcome_message') ? '✓' : '○'}
              </div>
              <span className={`text-sm ${
                businessData?.page_title || businessData?.page_description || businessData?.page_welcome_message || 
                isItemSkipped('page_title') || isItemSkipped('page_description') || isItemSkipped('page_welcome_message')
                  ? 'text-green-700 font-medium' 
                  : 'text-gray-500'
              }`}>
                Add custom page content (title, description, or welcome message)
                {(isItemSkipped('page_title') || isItemSkipped('page_description') || isItemSkipped('page_welcome_message')) && (
                  <span className="ml-2 text-blue-600">(some items skipped)</span>
                )}
              </span>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                businessData?.page_header_photo || isItemSkipped('page_header_photo')
                  ? 'bg-green-100 text-green-600' 
                  : 'bg-gray-100 text-gray-400'
              }`}>
                {businessData?.page_header_photo || isItemSkipped('page_header_photo') ? '✓' : '○'}
              </div>
              <span className={`text-sm ${
                businessData?.page_header_photo || isItemSkipped('page_header_photo')
                  ? 'text-green-700 font-medium' 
                  : 'text-gray-500'
              }`}>
                Add a custom header photo
                {isItemSkipped('page_header_photo') && (
                  <span className="ml-2 text-blue-600">(skipped)</span>
                )}
              </span>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                businessData?.page_categories && businessData.page_categories.length > 0
                  ? 'bg-green-100 text-green-600' 
                  : 'bg-gray-100 text-gray-400'
              }`}>
                {businessData?.page_categories && businessData.page_categories.length > 0 ? '✓' : '○'}
              </div>
              <span className={`text-sm ${
                businessData?.page_categories && businessData.page_categories.length > 0
                  ? 'text-green-700 font-medium' 
                  : 'text-gray-500'
              }`}>
                Organize services into categories
              </span>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                businessData?.page_enabled
                  ? 'bg-green-100 text-green-600' 
                  : 'bg-gray-100 text-gray-400'
              }`}>
                {businessData?.page_enabled ? '✓' : '○'}
              </div>
              <span className={`text-sm ${
                businessData?.page_enabled
                  ? 'text-green-700 font-medium' 
                  : 'text-gray-500'
              }`}>
                Publish your page (make it live)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Page Template Selector Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center mb-6">
          <div className="w-10 h-10 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg flex items-center justify-center mr-3">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Page Template</h3>
            <p className="text-sm text-gray-600">Choose the visual style for your booking page</p>
          </div>
        </div>

        {/* Current Template Status */}
        {businessData?.page_template ? (
          <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg shadow-sm">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center animate-pulse">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-blue-900">
                  🎨 Active Template: <span className="capitalize font-semibold">{businessData.page_template}</span>
                </p>
                <p className="text-xs text-blue-700">
                  This template is now active and will be used for your public booking page
                </p>
                <p className="text-xs text-blue-600 mt-1">
                  Debug: page_template = "{businessData.page_template}" (type: {typeof businessData.page_template})
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="mb-4 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg shadow-sm">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-yellow-500 to-orange-600 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-yellow-900">
                  ⚠️ No Template Selected
                </p>
                <p className="text-xs text-yellow-700">
                  Defaulting to 'modern' template. Select a template below to customize your page.
                </p>
                <p className="text-xs text-yellow-600 mt-1">
                  Debug: page_template = {businessData?.page_template === null ? 'null' : businessData?.page_template === undefined ? 'undefined' : `"${businessData.page_template}"`} (type: {typeof businessData?.page_template})
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-4">
          <div 
            onClick={() => {
              console.log('Selecting minimal template, current businessData:', businessData);
              onBusinessUpdate({ ...businessData, page_template: 'minimal' });
              showNotification('✅ Minimal template selected and saved! Your booking page now uses a clean, simple design. Refresh your public page to see the changes.', 'success');
            }}
            className={`p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md ${
              businessData?.page_template === 'minimal'
                ? 'border-blue-500 bg-blue-50 shadow-md' 
                : 'border-gray-200 hover:border-blue-300 hover:bg-blue-25'
            }`}
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-lg mx-auto mb-3 flex items-center justify-center">
                <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                  </svg>
                </div>
              <h4 className="font-medium text-gray-900">Minimal</h4>
              <p className="text-sm text-gray-600">Clean and simple design</p>
              {businessData?.page_template === 'minimal' && (
                <div className="mt-2 px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full font-medium">
                  ✓ Selected & Active
                </div>
              )}
            </div>
          </div>

          <div
            onClick={() => {
              console.log('Selecting modern template, current businessData:', businessData);
              onBusinessUpdate({ ...businessData, page_template: 'modern' });
              showNotification('✅ Modern template selected and saved! Your booking page now uses a contemporary, stylish design. Refresh your public page to see the changes.', 'success');
            }}
            className={`p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md ${
              businessData?.page_template === 'modern'
                ? 'border-blue-500 bg-blue-50 shadow-md'
                : 'border-gray-200 hover:border-blue-300 hover:bg-blue-25'
            }`}
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-400 to-purple-500 rounded-lg mx-auto mb-3 flex items-center justify-center">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
              <h4 className="font-medium text-gray-900">Modern</h4>
              <p className="text-sm text-gray-600">Contemporary and stylish</p>
              {businessData?.page_template === 'modern' && (
                <div className="mt-2 px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full font-medium">
                  ✓ Selected & Active
                </div>
              )}
            </div>
          </div>

          <div
            onClick={() => {
              console.log('Selecting elegant template, current businessData:', businessData);
              const updatedData = { ...businessData, page_template: 'elegant' };
              console.log('Updated data being sent:', updatedData);
              onBusinessUpdate(updatedData);
              showNotification('✅ Elegant template selected and saved! Your booking page now uses a sophisticated, refined design. Refresh your public page to see the changes.', 'success');
            }}
            className={`p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md ${
              businessData?.page_template === 'elegant'
                ? 'border-blue-500 bg-blue-50 shadow-md'
                : 'border-gray-200 hover:border-blue-300 hover:bg-blue-25'
            }`}
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-amber-400 to-orange-500 rounded-lg mx-auto mb-3 flex items-center justify-center">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                  </svg>
                </div>
              <h4 className="font-medium text-gray-900">Elegant</h4>
              <p className="text-sm text-gray-600">Sophisticated and refined</p>
              {businessData?.page_template === 'elegant' && (
                <div className="mt-2 px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full font-medium">
                  ✓ Selected & Active
                </div>
              )}
            </div>
          </div>
        </div>
        
        {/* Template Selection Instructions */}
        <div className="mt-4 p-3 bg-gray-50 border border-gray-200 rounded-lg">
          <div className="flex items-start space-x-2">
            <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center mt-0.5">
              <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="text-sm text-gray-600">
              <p className="font-medium text-gray-700 mb-1">💡 Template Selection Tips:</p>
              <ul className="space-y-1 text-xs">
                <li>• <strong>Click any template</strong> to select and save it immediately</li>
                <li>• You'll see a confirmation notification when a template is saved</li>
                <li>• The selected template will be applied to your public booking page</li>
                <li>• You can change templates anytime - the change takes effect immediately</li>
                <li>• <strong>Important:</strong> Refresh your public page to see template changes</li>
              </ul>
            </div>
          </div>
        </div>
        
        {/* Template Change Notice */}
        <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
          <div className="flex items-start space-x-2">
            <div className="w-5 h-5 bg-amber-500 rounded-full flex items-center justify-center mt-0.5">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <div className="text-sm text-amber-700">
              <p className="font-medium mb-1">🔄 Template Changes:</p>
              <p className="text-xs">After selecting a new template, you may need to refresh your public booking page to see the visual changes. The template selection is saved immediately, but the page layout updates may require a refresh.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Page Content Editor Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center mb-6">
          <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center mr-3">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Page Content Editor</h3>
            <p className="text-sm text-gray-600">Customize what customers see on your public booking page</p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Page Title */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">
              Page Title
              <span className="text-gray-500 font-normal ml-1">(optional)</span>
              {businessData?.page_title && (
                <span className="ml-2 px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                  ✅ Added
                </span>
              )}
                {isItemSkipped('page_title') && (
                  <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                    ⏭️ Skipped
                </span>
              )}
            </label>
              <div className="flex space-x-2">
                {isItemSkipped('page_title') ? (
                  <button
                    onClick={() => unskipItem('page_title')}
                    className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
                  >
                    Unskip
                  </button>
                ) : (
                  <button
                    onClick={() => skipItem('page_title')}
                    className="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                  >
                    Skip
                  </button>
                )}
              </div>
            </div>
            {!isItemSkipped('page_title') && (
              <>
            <input
              type="text"
              value={businessData?.page_title || ''}
              onChange={(e) => onBusinessUpdate({ ...businessData, page_title: e.target.value })}
              placeholder="Enter a custom title for your booking page..."
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white ${
                businessData?.page_title ? 'border-green-300 bg-green-50' : 'border-gray-300'
              }`}
              style={{ color: '#111827' }}
            />
            <p className="text-xs text-gray-500 mt-1">
              This will be the main heading on your booking page. If left empty, your business name will be used.
            </p>
            <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded text-xs text-blue-700">
              💡 <strong>Example:</strong> "Book Your Perfect Appointment" or "Schedule with [Your Business Name]"
            </div>
              </>
            )}
          </div>

          {/* Page Description */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">
              Page Description
              <span className="text-gray-500 font-normal ml-1">(optional)</span>
              {businessData?.page_description && (
                <span className="ml-2 px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                  ✅ Added
                </span>
              )}
                {isItemSkipped('page_description') && (
                  <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                    ⏭️ Skipped
                </span>
              )}
            </label>
              <div className="flex space-x-2">
                {isItemSkipped('page_description') ? (
                  <button
                    onClick={() => unskipItem('page_description')}
                    className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
                  >
                    Unskip
                  </button>
                ) : (
                  <button
                    onClick={() => skipItem('page_description')}
                    className="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                  >
                    Skip
                  </button>
                )}
              </div>
            </div>
            {!isItemSkipped('page_description') && (
              <>
            <textarea
              value={businessData?.page_description || ''}
              onChange={(e) => onBusinessUpdate({ ...businessData, page_description: e.target.value })}
              placeholder="Describe what makes your business special..."
              rows={3}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white ${
                businessData?.page_description ? 'border-green-300 bg-green-50' : 'border-gray-300'
              }`}
              style={{ color: '#111827' }}
            />
            <p className="text-xs text-gray-500 mt-1">
              This will be displayed below the title. If left empty, your business description will be used.
            </p>
            <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded text-xs text-blue-700">
              💡 <strong>Example:</strong> "Professional services with a personal touch. Book your appointment today and experience the difference quality makes."
            </div>
              </>
            )}
          </div>

          {/* Welcome Message */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">
              Welcome Message
              <span className="text-gray-500 font-normal ml-1">(optional)</span>
              {businessData?.page_welcome_message && (
                <span className="ml-2 px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                  ✅ Added
                </span>
              )}
                {isItemSkipped('page_welcome_message') && (
                  <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                    ⏭️ Skipped
                </span>
              )}
            </label>
              <div className="flex space-x-2">
                {isItemSkipped('page_welcome_message') ? (
                  <button
                    onClick={() => unskipItem('page_welcome_message')}
                    className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
                  >
                    Unskip
                  </button>
                ) : (
                  <button
                    onClick={() => skipItem('page_welcome_message')}
                    className="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                  >
                    Skip
                  </button>
                )}
              </div>
            </div>
            {!isItemSkipped('page_welcome_message') && (
              <>
            <textarea
              value={businessData?.page_welcome_message || ''}
              onChange={(e) => onBusinessUpdate({ ...businessData, page_welcome_message: e.target.value })}
              placeholder="Welcome! We're excited to serve you..."
              rows={3}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white ${
                businessData?.page_welcome_message ? 'border-green-300 bg-green-50' : 'border-gray-300'
              }`}
              style={{ color: '#111827' }}
            />
            <p className="text-xs text-gray-500 mt-1">
              This message will appear in a highlighted box below the description. Perfect for special announcements, promotions, or instructions.
            </p>
            <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded text-xs text-blue-700">
              💡 <strong>Example:</strong> "🎉 New customers get 20% off their first visit! Book now to claim your discount."
            </div>
              </>
            )}
          </div>

          {/* Enhanced Live Preview Section */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-medium text-gray-900">🎨 Page Status & Quick Access</h4>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-xs text-green-600 font-medium">LIVE</span>
              </div>
            </div>
            {businessData?.slug ? (
              <div className="space-y-4">
                {/* Page Header Preview */}
                <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
                  <div className="text-center">
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">
                      {businessData?.page_title || businessData?.name || 'Your Business Name'}
                    </h1>
                    <p className="text-gray-600 mb-3">
                      {businessData?.page_description || businessData?.description || 'Your business description will appear here'}
                    </p>
                    {businessData?.page_welcome_message && (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                        <p className="text-blue-800 text-sm">{businessData.page_welcome_message}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Page Elements Preview */}
                <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
                  <h5 className="font-medium text-gray-900 mb-3 text-center">Page Elements Preview</h5>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    {/* Business Hours */}
                    <div className={`flex items-center space-x-2 p-2 rounded ${businessData?.page_show_hours ? 'bg-green-50 border border-green-200' : 'bg-gray-50 border border-gray-200'}`}>
                      <span className={`w-3 h-3 rounded-full ${businessData?.page_show_hours ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                      <span className={businessData?.page_show_hours ? 'text-green-700' : 'text-gray-500'}>
                        🕐 Business Hours {businessData?.page_show_hours ? '✅' : '❌'}
                      </span>
                    </div>

                    {/* Map */}
                    <div className={`flex items-center space-x-2 p-2 rounded ${businessData?.page_show_map ? 'bg-green-50 border border-green-200' : 'bg-gray-50 border border-gray-200'}`}>
                      <span className={`w-3 h-3 rounded-full ${businessData?.page_show_map ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                      <span className={businessData?.page_show_map ? 'text-green-700' : 'text-gray-500'}>
                        🗺️ Location Map {businessData?.page_show_map ? '✅' : '❌'}
                      </span>
                    </div>

                    {/* Reviews */}
                    <div className={`flex items-center space-x-2 p-2 rounded ${businessData?.page_show_reviews ? 'bg-green-50 border border-green-200' : 'bg-gray-50 border border-gray-200'}`}>
                      <span className={`w-3 h-3 rounded-full ${businessData?.page_show_reviews ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                      <span className={businessData?.page_show_reviews ? 'text-green-700' : 'text-gray-500'}>
                        ⭐ Customer Reviews {businessData?.page_show_reviews ? '✅' : '❌'}
                      </span>
                    </div>

                    {/* Stats */}
                    <div className={`flex items-center space-x-2 p-2 rounded ${businessData?.page_show_stats ? 'bg-green-50 border border-green-200' : 'bg-gray-50 border border-gray-200'}`}>
                      <span className={`w-3 h-3 rounded-full ${businessData?.page_show_stats ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                      <span className={businessData?.page_show_stats ? 'text-green-700' : 'text-gray-500'}>
                        📊 Business Stats {businessData?.page_show_stats ? '✅' : '❌'}
                      </span>
                    </div>

                    {/* Contact */}
                    <div className={`flex items-center space-x-2 p-2 rounded ${businessData?.page_show_contact ? 'bg-green-50 border border-green-200' : 'bg-gray-50 border border-gray-200'}`}>
                      <span className={`w-3 h-3 rounded-full ${businessData?.page_show_contact ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                      <span className={businessData?.page_show_contact ? 'text-green-700' : 'text-gray-500'}>
                        📞 Contact Info {businessData?.page_show_contact ? '✅' : '❌'}
                      </span>
                    </div>

                    {/* Offers */}
                    <div className={`flex items-center space-x-2 p-2 rounded ${businessData?.page_show_offers ? 'bg-green-50 border border-green-200' : 'bg-gray-50 border border-gray-200'}`}>
                      <span className={`w-3 h-3 rounded-full ${businessData?.page_show_offers ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                      <span className={businessData?.page_show_offers ? 'text-green-700' : 'text-gray-500'}>
                        🎁 Special Offers {businessData?.page_show_offers ? '✅' : '❌'}
                      </span>
                    </div>



                    {/* Template */}
                    <div className="flex items-center space-x-2 p-2 rounded bg-blue-50 border border-blue-200">
                      <span className="w-3 h-3 rounded-full bg-blue-500"></span>
                      <span className="text-blue-700">
                        🎨 Template: {businessData?.page_template || 'minimal'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Color Scheme Customization */}
                <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
                  <h5 className="font-medium text-gray-900 mb-4 text-center">🎨 Color Scheme Customization</h5>
                  <p className="text-sm text-gray-600 text-center mb-4">
                    Customize your booking page colors. Changes apply instantly to your live page!
                  </p>
                  
                  <div className="grid md:grid-cols-3 gap-6">
                    {/* Primary Color */}
                    <div className="text-center">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Primary Color
                      </label>
                      <div className="flex items-center justify-center space-x-3">
                                                 <input
                           type="color"
                           value={businessData?.page_primary_color || '#3B82F6'}
                           onChange={(e) => {
                             const newColor = e.target.value;
                             onBusinessUpdate({
                               ...businessData,
                               page_primary_color: newColor
                             });
                             showNotification(`Primary color updated to ${newColor}`, 'success');
                           }}
                           className="w-12 h-12 rounded-lg border-2 border-gray-300 cursor-pointer hover:border-gray-400 transition-colors"
                           title="Click to change primary color"
                         />
                        <input
                          type="text"
                          value={businessData?.page_primary_color || '#3B82F6'}
                          onChange={(e) => {
                            const newColor = e.target.value;
                            onBusinessUpdate({
                              ...businessData,
                              page_primary_color: newColor
                            });
                          }}
                          placeholder="#3B82F6"
                          className="w-24 px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      <div className="mt-2">
                        <div 
                          className="w-8 h-8 rounded-full border-2 border-gray-300 mx-auto"
                          style={{ backgroundColor: businessData?.page_primary_color || '#3B82F6' }}
                        ></div>
                        <span className="text-xs text-gray-600 mt-1 block">Primary</span>
                      </div>
                    </div>

                    {/* Secondary Color */}
                    <div className="text-center">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Secondary Color
                      </label>
                      <div className="flex items-center justify-center space-x-3">
                                                 <input
                           type="color"
                           value={businessData?.page_secondary_color || '#1E40AF'}
                           onChange={(e) => {
                             const newColor = e.target.value;
                             onBusinessUpdate({
                               ...businessData,
                               page_secondary_color: newColor
                             });
                             showNotification(`Secondary color updated to ${newColor}`, 'success');
                           }}
                           className="w-12 h-12 rounded-lg border-2 border-gray-300 cursor-pointer hover:border-gray-400 transition-colors"
                           title="Click to change secondary color"
                         />
                        <input
                          type="text"
                          value={businessData?.page_secondary_color || '#1E40AF'}
                          onChange={(e) => {
                            const newColor = e.target.value;
                            onBusinessUpdate({
                              ...businessData,
                              page_secondary_color: newColor
                            });
                          }}
                          placeholder="#1E40AF"
                          className="w-24 px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      <div className="mt-2">
                        <div 
                          className="w-8 h-8 rounded-full border-2 border-gray-300 mx-auto"
                          style={{ backgroundColor: businessData?.page_secondary_color || '#1E40AF' }}
                        ></div>
                        <span className="text-xs text-gray-600 mt-1 block">Secondary</span>
                      </div>
                    </div>

                    {/* Accent Color */}
                    <div className="text-center">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Accent Color
                      </label>
                      <div className="flex items-center justify-center space-x-3">
                                                 <input
                           type="color"
                           value={businessData?.page_accent_color || '#60A5FA'}
                           onChange={(e) => {
                             const newColor = e.target.value;
                             onBusinessUpdate({
                               ...businessData,
                               page_accent_color: newColor
                             });
                             showNotification(`Accent color updated to ${newColor}`, 'success');
                           }}
                           className="w-12 h-12 rounded-lg border-2 border-gray-300 cursor-pointer hover:border-gray-400 transition-colors"
                           title="Click to change accent color"
                         />
                        <input
                          type="text"
                          value={businessData?.page_accent_color || '#60A5FA'}
                          onChange={(e) => {
                            const newColor = e.target.value;
                            onBusinessUpdate({
                              ...businessData,
                              page_accent_color: newColor
                            });
                          }}
                          placeholder="#60A5FA"
                          className="w-24 px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      <div className="mt-2">
                        <div 
                          className="w-8 h-8 rounded-full border-2 border-gray-300 mx-auto"
                          style={{ backgroundColor: businessData?.page_accent_color || '#60A5FA' }}
                        ></div>
                        <span className="text-xs text-gray-600 mt-1 block">Accent</span>
                      </div>
                    </div>
                  </div>

                  {/* Color Preview */}
                  <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <h6 className="text-sm font-medium text-gray-700 mb-3 text-center">Live Color Preview</h6>
                    <div className="flex justify-center space-x-4">
                      <div className="text-center">
                        <div 
                          className="w-12 h-12 rounded-lg border-2 border-gray-300 mb-2 shadow-sm"
                          style={{ backgroundColor: businessData?.page_primary_color || '#3B82F6' }}
                        ></div>
                        <span className="text-xs text-gray-600">Primary</span>
                      </div>
                      <div className="text-center">
                        <div 
                          className="w-12 h-12 rounded-lg border-2 border-gray-300 mb-2 shadow-sm"
                          style={{ backgroundColor: businessData?.page_secondary_color || '#1E40AF' }}
                        ></div>
                        <span className="text-xs text-gray-600">Secondary</span>
                      </div>
                      <div className="text-center">
                        <div 
                          className="w-12 h-12 rounded-lg border-2 border-gray-300 mb-2 shadow-sm"
                          style={{ backgroundColor: businessData?.page_accent_color || '#60A5FA' }}
                        ></div>
                        <span className="text-xs text-gray-600">Accent</span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 text-center mt-3">
                      💡 These colors will be applied to your booking page at <strong>/book/{businessData?.slug}</strong>
                    </p>
                  </div>

                  {/* Quick Color Presets */}
                  <div className="mt-4">
                    <h6 className="text-sm font-medium text-gray-700 mb-3 text-center">Quick Color Presets</h6>
                    <div className="flex flex-wrap justify-center gap-2">
                      {[
                        { name: 'Ocean Blue', primary: '#0EA5E9', secondary: '#0369A1', accent: '#38BDF8' },
                        { name: 'Forest Green', primary: '#10B981', secondary: '#047857', accent: '#34D399' },
                        { name: 'Sunset Orange', primary: '#F59E0B', secondary: '#D97706', accent: '#FBBF24' },
                        { name: 'Royal Purple', primary: '#8B5CF6', secondary: '#7C3AED', accent: '#A78BFA' },
                        { name: 'Rose Pink', primary: '#EC4899', secondary: '#DB2777', accent: '#F472B6' }
                      ].map((preset) => (
                        <button
                          key={preset.name}
                          onClick={() => {
                            onBusinessUpdate({
                              ...businessData,
                              page_primary_color: preset.primary,
                              page_secondary_color: preset.secondary,
                              page_accent_color: preset.accent
                            });
                            showNotification(`${preset.name} color scheme applied!`, 'success');
                          }}
                          className="px-3 py-2 text-xs bg-white border border-gray-200 rounded-lg hover:border-gray-300 hover:shadow-sm transition-all duration-200"
                          title={`Apply ${preset.name} color scheme`}
                        >
                          <div className="flex items-center space-x-2">
                            <div className="flex space-x-1">
                              <div 
                                className="w-3 h-3 rounded-full border border-gray-200"
                                style={{ backgroundColor: preset.primary }}
                              ></div>
                              <div 
                                className="w-3 h-3 rounded-full border border-gray-200"
                                style={{ backgroundColor: preset.secondary }}
                              ></div>
                              <div 
                                className="w-3 h-3 rounded-full border border-gray-200"
                                style={{ backgroundColor: preset.accent }}
                              ></div>
                            </div>
                            <span className="text-gray-700">{preset.name}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Real-Time Color Preview */}
                <div className="mt-6 bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
                  <h6 className="text-sm font-medium text-gray-700 mb-4 text-center">🎨 Real-Time Color Preview</h6>
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Button Preview */}
                    <div className="space-y-4">
                      <h6 className="text-xs font-medium text-gray-600 uppercase tracking-wide">Button Styles</h6>
                      <div className="space-y-3">
                        <button 
                          className="px-4 py-2 rounded-lg font-medium transition-all duration-200"
                          style={{ 
                            backgroundColor: businessData?.page_primary_color || '#3B82F6',
                            color: 'white'
                          }}
                        >
                          Primary Button
                        </button>
                        <button 
                          className="px-4 py-2 rounded-lg font-medium border-2 transition-all duration-200"
                          style={{ 
                            borderColor: businessData?.page_primary_color || '#3B82F6',
                            color: businessData?.page_primary_color || '#3B82F6'
                          }}
                        >
                          Secondary Button
                        </button>
                        <button 
                          className="px-4 py-2 rounded-lg font-medium transition-all duration-200"
                          style={{ 
                            backgroundColor: businessData?.page_accent_color || '#60A5FA',
                            color: 'white'
                          }}
                        >
                          Accent Button
                        </button>
                      </div>
                    </div>

                    {/* Text & Accent Preview */}
                    <div className="space-y-4">
                      <h6 className="text-xs font-medium text-gray-600 uppercase tracking-wide">Text & Accents</h6>
                      <div className="space-y-3">
                        <div 
                          className="text-lg font-semibold"
                          style={{ color: businessData?.page_primary_color || '#3B82F6' }}
                        >
                          Primary Text Color
                        </div>
                        <div 
                          className="text-base"
                          style={{ color: businessData?.page_secondary_color || '#1E40AF' }}
                        >
                          Secondary Text Color
                        </div>
                        <div className="flex space-x-2">
                          <div 
                            className="w-4 h-4 rounded-full"
                            style={{ backgroundColor: businessData?.page_accent_color || '#60A5FA' }}
                          ></div>
                          <span className="text-sm text-gray-600">Accent Color Dot</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-xs text-blue-700 text-center">
                      🚀 <strong>Live Preview:</strong> Open your booking page in a new tab to see these colors in action!
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="text-center space-y-2">
                  <Link 
                    href={`/book/${businessData.slug}`}
                    target="_blank"
                    className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    Open Live Page in New Tab
                  </Link>
                  <div className="text-xs text-gray-500">
                    💡 This opens your actual public booking page so you can see real-time changes!
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-6">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-gray-600 mb-2">Page preview not available</p>
                <p className="text-sm text-gray-500">Your business needs a slug to generate the preview</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Page Display Options Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center mb-6">
          <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg flex items-center justify-center mr-3">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Page Display Options</h3>
            <p className="text-sm text-gray-600">Control what information is shown to customers on your booking page</p>
            <p className="text-xs text-blue-600 mt-1">💡 Toggle these switches to see live preview updates below!</p>
            <p className="text-xs text-green-600 mt-1">✏️ Click "Edit" buttons to go directly to General Settings where you can edit that information!</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Business Hours Toggle */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Show Business Hours</h4>
                <p className="text-sm text-gray-600">Display your operating hours to customers</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => changeActiveSection('general', 'business-hours-section')}
                className="px-3 py-1.5 text-xs bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors flex items-center space-x-1"
                title="Go to General Settings to edit business hours"
              >
                <span>✏️</span>
                <span>Edit</span>
              </button>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={businessData?.page_show_hours ?? true}
                  onChange={(e) => {
                    const newValue = e.target.checked;
                    // Update local state immediately for instant preview
                    const updatedData = { ...businessData, page_show_hours: newValue };
                    onBusinessUpdate(updatedData);
                  }}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>







          {/* Location Map Toggle */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Show Location Map</h4>
                <p className="text-sm text-gray-600">Display your business location on a map</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => changeActiveSection('general', 'business-hours-section')}
                className="px-3 py-1.5 text-xs bg-green-100 text-green-700 rounded-md hover:bg-green-200 transition-colors flex items-center space-x-1"
                title="Go to General Settings to edit business location and address"
              >
                <span>✏️</span>
                <span>Edit</span>
              </button>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={businessData?.page_show_map ?? false}
                  onChange={(e) => onBusinessUpdate({ ...businessData, page_show_map: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>

          {/* Customer Reviews Toggle */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                </svg>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Show Customer Reviews</h4>
                <p className="text-sm text-gray-600">Display testimonials and ratings</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => changeActiveSection('general', 'business-info-section')}
                className="px-3 py-1.5 text-xs bg-yellow-100 text-yellow-700 rounded-md hover:bg-yellow-200 transition-colors flex items-center space-x-1"
                title="Go to General Settings to edit review and testimonial settings"
              >
                <span>✏️</span>
                <span>Edit</span>
              </button>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={businessData?.page_show_reviews ?? false}
                  onChange={(e) => onBusinessUpdate({ ...businessData, page_show_reviews: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>

          {/* Contact Info Toggle */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Show Contact Info</h4>
                <p className="text-sm text-gray-600">Display phone, email, and address</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => changeActiveSection('general', 'business-info-section')}
                className="px-3 py-1.5 text-xs bg-indigo-100 text-indigo-700 rounded-md hover:bg-indigo-200 transition-colors flex items-center space-x-1"
                title="Go to General Settings to edit contact information"
              >
                <span>✏️</span>
                <span>Edit</span>
              </button>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={businessData?.page_show_contact ?? true}
                  onChange={(e) => onBusinessUpdate({ ...businessData, page_show_contact: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>

          {/* Special Offers Toggle */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Show Special Offers</h4>
                <p className="text-sm text-gray-600">Display promotions and discounts</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => changeActiveSection('general', 'special-offers-section')}
                className="px-3 py-1.5 text-xs bg-orange-100 text-orange-700 rounded-md hover:bg-orange-200 transition-colors flex items-center space-x-1"
                title="Go to General Settings to edit special offers and promotions"
              >
                <span>✏️</span>
                <span>Edit</span>
              </button>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={businessData?.page_show_offers ?? false}
                  onChange={(e) => onBusinessUpdate({ ...businessData, page_show_offers: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>



          {/* Why Choose Us Toggle */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Show Why Choose Us</h4>
                <p className="text-sm text-gray-600">Display your unique selling points and benefits</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => changeActiveSection('general', 'why-choose-us-section')}
                className="px-3 py-1.5 text-xs bg-emerald-100 text-emerald-700 rounded-md hover:bg-emerald-200 transition-colors flex items-center space-x-1"
                title="Go to General Settings to edit Why Choose Us content and benefits"
              >
                <span>✏️</span>
                <span>Edit</span>
              </button>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={businessData?.page_show_why_choose_us ?? true}
                  onChange={(e) => onBusinessUpdate({ ...businessData, page_show_why_choose_us: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>

          {/* About Me Toggle */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Show About Me Section</h4>
                <p className="text-sm text-gray-600">Display your personal story and background</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={businessData?.page_show_about_me ?? true}
                  onChange={(e) => onBusinessUpdate({ ...businessData, page_show_about_me: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>

          {/* About Me Content Section */}
          {businessData?.page_show_about_me && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center justify-between mb-4">
                <h5 className="font-medium text-blue-900">👋 About Me Content</h5>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-blue-700">
                    {businessData?.page_about_me ? '✅ Content added' : '📝 No content yet'}
                  </span>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-blue-800 mb-2">
                    About Me Description
                  </label>
                  <textarea
                    value={businessData?.page_about_me || ''}
                    onChange={(e) => onBusinessUpdate({ ...businessData, page_about_me: e.target.value })}
                    rows={6}
                    className="w-full px-3 py-2 border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black resize-none"
                    placeholder="Tell customers about yourself, your experience, qualifications, and what makes you unique. This helps build trust and personal connection with potential clients..."
                  />
                  <p className="text-xs text-blue-600 mt-1">
                    Share your story, experience, and what makes you special. This will appear in the About Me section of your booking page.
                  </p>
                </div>
              </div>
              
              {(!businessData?.page_about_me || businessData.page_about_me.trim() === '') && (
                <div className="text-center py-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <p className="text-sm text-blue-600">Write your about me content above to personalize your booking page!</p>
                </div>
              )}
            </div>
          )}

          {/* FAQ Toggle */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Show FAQ Section</h4>
                <p className="text-sm text-gray-600">Display frequently asked questions and answers</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => changeActiveSection('general', 'faq-section')}
                className="px-3 py-1.5 text-xs bg-purple-100 text-purple-700 rounded-md hover:bg-purple-200 transition-colors flex items-center space-x-1"
                title="Go to General Settings to edit FAQ content and questions"
              >
                <span>✏️</span>
                <span>Edit</span>
              </button>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={businessData?.page_show_faq ?? false}
                  onChange={(e) => onBusinessUpdate({ ...businessData, page_show_faq: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>

          {/* Photo Gallery Toggle */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Show Photo Gallery</h4>
                <p className="text-sm text-gray-600">Display a beautiful photo gallery showcasing your work</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={businessData?.page_show_photo_gallery ?? false}
                  onChange={(e) => onBusinessUpdate({ ...businessData, page_show_photo_gallery: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>

          {/* Photo Gallery Upload Section */}
          {businessData?.page_show_photo_gallery && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center justify-between mb-4">
                <h5 className="font-medium text-blue-900">📸 Photo Gallery Images</h5>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-blue-700">
                    {businessData?.gallery_photos?.length || 0} photos uploaded
                  </span>
                  <button
                    onClick={() => document.getElementById('gallery-upload')?.click()}
                    className="px-3 py-1.5 text-xs bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center space-x-1"
                  >
                    <span>📤</span>
                    <span>Add Photos</span>
                  </button>
                </div>
              </div>
              
              <input
                id="gallery-upload"
                type="file"
                multiple
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const files = Array.from(e.target.files || []);
                  if (files.length > 0) {
                    // Handle file upload logic here
                    const newPhotos = files.map(file => ({
                      id: Date.now() + Math.random(),
                      url: URL.createObjectURL(file),
                      name: file.name,
                      likes: 0,
                      uploaded_at: new Date().toISOString()
                    }));
                    
                    const currentPhotos = businessData?.gallery_photos || [];
                    onBusinessUpdate({
                      ...businessData,
                      gallery_photos: [...currentPhotos, ...newPhotos]
                    });
                  }
                }}
              />
              
              {/* Display uploaded photos */}
              {businessData?.gallery_photos && businessData.gallery_photos.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {businessData.gallery_photos.map((photo: any, index: number) => (
                    <div key={photo.id} className="relative group">
                      <img
                        src={photo.url}
                        alt={photo.name}
                        className="w-full h-24 object-cover rounded-lg"
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200 rounded-lg flex items-center justify-center">
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex space-x-2">
                          <button
                            onClick={() => {
                              const updatedPhotos = businessData.gallery_photos.filter((p: any) => p.id !== photo.id);
                              onBusinessUpdate({
                                ...businessData,
                                gallery_photos: updatedPhotos
                              });
                            }}
                            className="p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                            title="Remove photo"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>
                      <div className="absolute bottom-1 left-1 bg-white bg-opacity-90 rounded px-1 py-0.5">
                        <span className="text-xs text-gray-700">❤️ {photo.likes || 0}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              {(!businessData?.gallery_photos || businessData.gallery_photos.length === 0) && (
                <div className="text-center py-6">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <p className="text-sm text-blue-600">No photos uploaded yet. Click "Add Photos" to get started!</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Summary of Display Options */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h4 className="font-medium text-blue-900 mb-2">📊 Display Options Summary</h4>
          <div className="grid md:grid-cols-2 gap-2 text-sm text-blue-800">
            <div>🕐 Business Hours: <span className="font-medium">{businessData?.page_show_hours ? '✅ Enabled' : '❌ Disabled'}</span></div>
            <div>🗺️ Location Map: <span className="font-medium">{businessData?.page_show_map ? '✅ Enabled' : '❌ Disabled'}</span></div>
            <div>⭐ Customer Reviews: <span className="font-medium">{businessData?.page_show_reviews ? '✅ Enabled' : '❌ Disabled'}</span></div>
            <div>📞 Contact Info: <span className="font-medium">{businessData?.page_show_contact ? '✅ Enabled' : '❌ Disabled'}</span></div>
            <div>💰 Special Offers: <span className="font-medium">{businessData?.page_show_offers ? '✅ Enabled' : '❌ Disabled'}</span></div>
            <div>✨ Why Choose Us: <span className="font-medium">{businessData?.page_show_why_choose_us ? '✅ Enabled' : '❌ Disabled'}</span></div>
            <div>👋 About Me: <span className="font-medium">{businessData?.page_show_about_me ? '✅ Enabled' : '❌ Disabled'}</span></div>
            <div>❓ FAQ Section: <span className="font-medium">{businessData?.page_show_faq ? '✅ Enabled' : '❌ Disabled'}</span></div>
            <div>📸 Photo Gallery: <span className="font-medium">{businessData?.page_show_photo_gallery ? '✅ Enabled' : '❌ Disabled'}</span></div>
          </div>
        </div>
      </div>

      {/* Custom Header Media Upload */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-medium text-gray-700">
            Page Header Media
            {businessData?.page_header_photo && (
              <span className="ml-2 px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                ✅ Added
              </span>
            )}
            {isItemSkipped('page_header_photo') && (
              <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                ⏭️ Skipped
              </span>
            )}
          </label>
          <div className="flex space-x-2">
            {isItemSkipped('page_header_photo') ? (
              <button
                onClick={() => unskipItem('page_header_photo')}
                className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
              >
                Unskip
              </button>
            ) : (
              <button
                onClick={() => skipItem('page_header_photo')}
                className="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
              >
                Skip
              </button>
            )}
          </div>
        </div>
        
        {!isItemSkipped('page_header_photo') && (
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            {businessData?.page_header_photo ? (
              <div className="space-y-3">
                {businessData.page_header_photo.includes('data:video') ? (
                  <video 
                    src={businessData.page_header_photo} 
                    className="w-full h-32 object-cover rounded-lg mx-auto"
                    controls
                    muted
                  />
                ) : (
                  <img 
                    src={businessData.page_header_photo} 
                    alt="Header" 
                    className="w-full h-32 object-cover rounded-lg mx-auto"
                  />
                )}
                <div className="flex justify-center space-x-2">
                  <button
                    onClick={() => onBusinessUpdate({ ...businessData, page_header_photo: null })}
                    className="px-3 py-1 bg-red-100 text-red-700 rounded text-sm hover:bg-red-200"
                  >
                    Remove Media
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Upload a photo or video to personalize your page header</p>
                  <p className="text-xs text-gray-500 mt-1">Photos: 1200x400px or larger | Videos: MP4, WebM, OGV</p>
                </div>
                
                {/* Photo Upload */}
                <div className="flex justify-center space-x-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (e) => {
                          onBusinessUpdate({ 
                            ...businessData, 
                            page_header_photo: e.target?.result as string 
                          });
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="hidden"
                    id="header-photo-upload"
                  />
                  <button
                    onClick={() => document.getElementById('header-photo-upload')?.click()}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    📸 Upload Photo
                  </button>
                  
                  {/* Video Upload */}
                  <input
                    type="file"
                    accept="video/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (e) => {
                          onBusinessUpdate({ 
                            ...businessData, 
                            page_header_photo: e.target?.result as string 
                          });
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="hidden"
                    id="header-video-upload"
                  />
                  <button
                    onClick={() => document.getElementById('header-video-upload')?.click()}
                    className="px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                  >
                    🎥 Upload Video
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Service Categories - Moved to Services Tab */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-center justify-between">
                <div>
            <h3 className="text-lg font-medium text-blue-900 mb-2">Service Categories</h3>
            <p className="text-blue-700 mb-3">
              💡 <strong>Tip:</strong> Go to the <strong>Services</strong> tab to manage categories and services in detail
            </p>
            <div className="text-blue-600 text-sm space-y-1">
              <p>• Create and manage service categories with toggle functionality</p>
              <p>• Add services directly under each category</p>
              <p>• Edit service details (name, price, duration, description)</p>
              <p>• Organize services for better customer experience</p>
                </div>
              </div>
          <div className="text-4xl">🎯</div>
            </div>
          </div>

      {/* Toast Notification */}
      {notification && (
        <Toast
          message={notification.message}
          type={notification.type}
          onClose={hideNotification}
        />
      )}
    </div>
  );
} 