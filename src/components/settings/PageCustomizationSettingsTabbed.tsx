import React, { useState } from 'react';
import Link from 'next/link';

interface PageCustomizationSettingsProps {
  businessData: any;
  onBusinessUpdate: (updatedData: any) => void;
  changeActiveSection: (section: 'general' | 'booking' | 'notifications' | 'billing' | 'page-customization' | 'integrations' | 'security' | 'services', subSection?: string) => void;
}

// Toast notification component
const Toast = ({ notification, onClose }: { notification: any; onClose: () => void }) => {
  if (!notification) return null;

  return (
    <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${
      notification.type === 'success' ? 'bg-green-100 text-green-800 border border-green-200' : 'bg-red-100 text-red-800 border border-red-200'
    }`}>
      <div className="flex items-center space-x-2">
        <span className="text-sm font-medium">{notification.message}</span>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
          ×
        </button>
      </div>
    </div>
  );
};

export default function PageCustomizationSettingsTabbed({ businessData, onBusinessUpdate, changeActiveSection }: PageCustomizationSettingsProps) {
  const [activeTab, setActiveTab] = useState('management');
  const [notification, setNotification] = useState<any>(null);
  const [skippedItems, setSkippedItems] = useState<Set<string>>(new Set(businessData?.skipped_customization_items || []));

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
    
    onBusinessUpdate({ 
      ...businessData, 
      skipped_customization_items: Array.from(newSkippedItems) 
    });
    
    showNotification(`"${itemKey}" restored`, 'success');
  };

  // Function to check if an item is skipped
  const isItemSkipped = (itemKey: string) => {
    return skippedItems.has(itemKey);
  };

  const tabs = [
    {
      id: 'management',
      name: 'Page Management',
      icon: '🎛️',
      description: 'Live/maintenance mode & preview'
    },
    {
      id: 'template',
      name: 'Template',
      icon: '🎨',
      description: 'Choose your page style'
    },
    {
      id: 'content',
      name: 'Content',
      icon: '📝',
      description: 'Title, colors & text'
    },
    {
      id: 'display',
      name: 'Display Options',
      icon: '👁️',
      description: 'Show/hide sections'
    },
    {
      id: 'media',
      name: 'Header Media',
      icon: '📸',
      description: 'Upload header photos'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center pb-6 border-b border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Page Customization</h2>
        <p className="text-gray-600">Customize your public booking page template, content, and publishing settings</p>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex flex-wrap gap-2 -mb-px">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`group px-6 py-4 border-b-2 font-medium text-sm transition-all duration-200 ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600 bg-blue-50'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              <div className="flex flex-col items-center space-y-1">
                <span className="text-lg">{tab.icon}</span>
                <span className="font-semibold">{tab.name}</span>
                <span className="text-xs text-gray-400 group-hover:text-gray-600">{tab.description}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="min-h-[600px]">
        {/* Page Management Tab */}
        {activeTab === 'management' && (
          <PageManagementTab 
            businessData={businessData}
            onBusinessUpdate={onBusinessUpdate}
          />
        )}

        {/* Template Tab */}
        {activeTab === 'template' && (
          <TemplateTab 
            businessData={businessData}
            onBusinessUpdate={onBusinessUpdate}
          />
        )}

        {/* Content Tab */}
        {activeTab === 'content' && (
          <ContentTab 
            businessData={businessData}
            onBusinessUpdate={onBusinessUpdate}
            skipItem={skipItem}
            unskipItem={unskipItem}
            isItemSkipped={isItemSkipped}
          />
        )}

        {/* Display Options Tab */}
        {activeTab === 'display' && (
          <DisplayOptionsTab 
            businessData={businessData}
            onBusinessUpdate={onBusinessUpdate}
            changeActiveSection={changeActiveSection}
          />
        )}

        {/* Header Media Tab */}
        {activeTab === 'media' && (
          <HeaderMediaTab 
            businessData={businessData}
            onBusinessUpdate={onBusinessUpdate}
            skipItem={skipItem}
            unskipItem={unskipItem}
            isItemSkipped={isItemSkipped}
          />
        )}
      </div>

      {/* Toast Notifications */}
      <Toast notification={notification} onClose={hideNotification} />
    </div>
  );
}

// Page Management Tab Component
const PageManagementTab = ({ businessData, onBusinessUpdate }: any) => (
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
            <span className="text-xs text-blue-600">
              Opens in new tab
            </span>
          </div>
        </div>
      </div>
    </div>

    {/* Live Page Controls */}
    <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="font-medium text-gray-900 mb-1">🚀 Go Live Controls</h4>
          <p className="text-sm text-gray-600">
            Control whether customers can access your booking page
          </p>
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
    </div>

    {/* Mode Explanation Cards */}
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
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mt-6">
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
  </div>
);

// Template Tab Component
const TemplateTab = ({ businessData, onBusinessUpdate }: any) => (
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
    <div className={`p-4 rounded-lg border mb-6 ${
      businessData?.page_template 
        ? 'bg-green-50 border-green-200' 
        : 'bg-blue-50 border-blue-200'
    }`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className={`w-3 h-3 rounded-full ${
            businessData?.page_template ? 'bg-green-500' : 'bg-blue-500'
          }`}></span>
          <span className={`font-medium ${
            businessData?.page_template ? 'text-green-800' : 'text-blue-800'
          }`}>
            Current Template: {businessData?.page_template || 'minimal'} 
          </span>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          businessData?.page_template 
            ? 'bg-green-100 text-green-800' 
            : 'bg-blue-100 text-blue-800'
        }`}>
          {businessData?.page_template ? 'Custom Selected' : 'Default'}
        </span>
      </div>
    </div>

    {/* Template Selection Grid */}
    <div className="grid md:grid-cols-3 gap-6">
      {/* Minimal Template */}
      <div className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
        (!businessData?.page_template || businessData?.page_template === 'minimal')
          ? 'border-blue-500 bg-blue-50'
          : 'border-gray-200 hover:border-gray-300'
      }`}
      onClick={() => onBusinessUpdate({ ...businessData, page_template: 'minimal' })}
      >
        <div className="aspect-w-16 aspect-h-10 mb-3">
          <div className="w-full h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded border flex items-center justify-center">
            <span className="text-gray-500 text-xs">Minimal Preview</span>
          </div>
        </div>
        <h4 className="font-medium text-gray-900 mb-1">🎯 Minimal</h4>
        <p className="text-sm text-gray-600">Clean and simple design focused on booking</p>
        <div className="mt-2 flex items-center space-x-2">
          <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded">✅ Default</span>
          <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded">📱 Mobile First</span>
        </div>
      </div>

      {/* Modern Template */}
      <div className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
        businessData?.page_template === 'modern'
          ? 'border-blue-500 bg-blue-50'
          : 'border-gray-200 hover:border-gray-300'
      }`}
      onClick={() => onBusinessUpdate({ ...businessData, page_template: 'modern' })}
      >
        <div className="aspect-w-16 aspect-h-10 mb-3">
          <div className="w-full h-24 bg-gradient-to-br from-purple-100 to-pink-200 rounded border flex items-center justify-center">
            <span className="text-purple-600 text-xs">Modern Preview</span>
          </div>
        </div>
        <h4 className="font-medium text-gray-900 mb-1">🚀 Modern</h4>
        <p className="text-sm text-gray-600">Bold gradients and contemporary styling</p>
        <div className="mt-2 flex items-center space-x-2">
          <span className="text-xs text-purple-600 bg-purple-100 px-2 py-1 rounded">✨ Premium</span>
          <span className="text-xs text-pink-600 bg-pink-100 px-2 py-1 rounded">🎨 Gradients</span>
        </div>
      </div>

      {/* Elegant Template */}
      <div className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
        businessData?.page_template === 'elegant'
          ? 'border-blue-500 bg-blue-50'
          : 'border-gray-200 hover:border-gray-300'
      }`}
      onClick={() => onBusinessUpdate({ ...businessData, page_template: 'elegant' })}
      >
        <div className="aspect-w-16 aspect-h-10 mb-3">
          <div className="w-full h-24 bg-gradient-to-br from-amber-50 to-amber-100 rounded border flex items-center justify-center border-amber-200">
            <span className="text-amber-700 text-xs">Elegant Preview</span>
          </div>
        </div>
        <h4 className="font-medium text-gray-900 mb-1">💎 Elegant</h4>
        <p className="text-sm text-gray-600">Sophisticated and professional appearance</p>
        <div className="mt-2 flex items-center space-x-2">
          <span className="text-xs text-amber-600 bg-amber-100 px-2 py-1 rounded">👔 Professional</span>
          <span className="text-xs text-yellow-600 bg-yellow-100 px-2 py-1 rounded">🏆 Luxury</span>
        </div>
      </div>
    </div>

    {/* Template Features Comparison */}
    <div className="mt-8 p-4 bg-gray-50 rounded-lg">
      <h4 className="font-medium text-gray-900 mb-3">Template Features</h4>
      <div className="grid md:grid-cols-3 gap-4 text-sm">
        <div>
          <h5 className="font-medium text-gray-800 mb-2">🎯 Minimal</h5>
          <ul className="space-y-1 text-gray-600">
            <li>• Clean, simple layout</li>
            <li>• Fast loading</li>
            <li>• Mobile optimized</li>
            <li>• Basic color scheme</li>
          </ul>
        </div>
        <div>
          <h5 className="font-medium text-gray-800 mb-2">🚀 Modern</h5>
          <ul className="space-y-1 text-gray-600">
            <li>• Gradient backgrounds</li>
            <li>• Animated elements</li>
            <li>• Bold typography</li>
            <li>• Contemporary design</li>
          </ul>
        </div>
        <div>
          <h5 className="font-medium text-gray-800 mb-2">💎 Elegant</h5>
          <ul className="space-y-1 text-gray-600">
            <li>• Sophisticated styling</li>
            <li>• Refined color palette</li>
            <li>• Professional appearance</li>
            <li>• Premium feel</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
);

// Content Tab Component  
const ContentTab = ({ businessData, onBusinessUpdate, skipItem, unskipItem, isItemSkipped }: any) => (
  <div className="space-y-6">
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

      {/* Page Title */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-medium text-gray-700">
            Page Title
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
        <input
          type="text"
          value={businessData?.page_title || ''}
          onChange={(e) => onBusinessUpdate({ ...businessData, page_title: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
          style={{ color: '#111827' }}
          placeholder="Enter a custom title for your booking page..."
          disabled={isItemSkipped('page_title')}
        />
        <p className="text-xs text-gray-500 mt-1">
          This appears as the main heading on your booking page. Leave empty to use your business name.
        </p>
      </div>

      {/* Page Description */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-medium text-gray-700">
            Page Description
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
        <textarea
          value={businessData?.page_description || ''}
          onChange={(e) => onBusinessUpdate({ ...businessData, page_description: e.target.value })}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none text-gray-900"
          style={{ color: '#111827' }}
          placeholder="Describe what makes your business special..."
          disabled={isItemSkipped('page_description')}
        />
        <p className="text-xs text-gray-500 mt-1">
          A brief description that appears below your page title to introduce your services.
        </p>
      </div>

      {/* Welcome Message */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-medium text-gray-700">
            Welcome Message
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
        <textarea
          value={businessData?.page_welcome_message || ''}
          onChange={(e) => onBusinessUpdate({ ...businessData, page_welcome_message: e.target.value })}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none text-gray-900"
          style={{ color: '#111827' }}
          placeholder="Welcome customers to your booking page with a friendly message..."
          disabled={isItemSkipped('page_welcome_message')}
        />
        <p className="text-xs text-gray-500 mt-1">
          A personal welcome message that helps visitors feel comfortable booking with you.
        </p>
      </div>
    </div>

    {/* Color Customization */}
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center mb-6">
        <div className="w-10 h-10 bg-gradient-to-r from-red-500 to-yellow-500 rounded-lg flex items-center justify-center mr-3">
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zM21 5a2 2 0 00-2-2h-4a2 2 0 00-2 2v12a4 4 0 004 4h4a2 2 0 002-2V5z" />
          </svg>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Color Customization</h3>
          <p className="text-sm text-gray-600">Choose from preset themes or customize your own color scheme</p>
        </div>
      </div>

      {/* Preset Color Themes */}
      <div className="mb-8">
        <h4 className="text-sm font-medium text-gray-700 mb-4">🎨 Preset Color Themes</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {/* Professional Blue */}
          <button
            onClick={() => {
              onBusinessUpdate({ 
                ...businessData, 
                page_primary_color: '#3B82F6',
                page_secondary_color: '#1E40AF', 
                page_accent_color: '#60A5FA'
              });
            }}
            className="group p-3 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all"
            title="Professional Blue"
          >
            <div className="flex space-x-1 mb-2">
              <div className="w-4 h-4 rounded-sm bg-blue-500"></div>
              <div className="w-4 h-4 rounded-sm bg-blue-700"></div>
              <div className="w-4 h-4 rounded-sm bg-blue-400"></div>
            </div>
            <p className="text-xs text-gray-600 group-hover:text-blue-600">Professional</p>
          </button>

          {/* Modern Green */}
          <button
            onClick={() => {
              onBusinessUpdate({ 
                ...businessData, 
                page_primary_color: '#10B981',
                page_secondary_color: '#047857', 
                page_accent_color: '#34D399'
              });
            }}
            className="group p-3 bg-gray-50 rounded-lg border border-gray-200 hover:border-green-300 hover:bg-green-50 transition-all"
            title="Modern Green"
          >
            <div className="flex space-x-1 mb-2">
              <div className="w-4 h-4 rounded-sm bg-emerald-500"></div>
              <div className="w-4 h-4 rounded-sm bg-emerald-700"></div>
              <div className="w-4 h-4 rounded-sm bg-emerald-400"></div>
            </div>
            <p className="text-xs text-gray-600 group-hover:text-green-600">Modern</p>
          </button>

          {/* Elegant Purple */}
          <button
            onClick={() => {
              onBusinessUpdate({ 
                ...businessData, 
                page_primary_color: '#8B5CF6',
                page_secondary_color: '#5B21B6', 
                page_accent_color: '#A78BFA'
              });
            }}
            className="group p-3 bg-gray-50 rounded-lg border border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-all"
            title="Elegant Purple"
          >
            <div className="flex space-x-1 mb-2">
              <div className="w-4 h-4 rounded-sm bg-violet-500"></div>
              <div className="w-4 h-4 rounded-sm bg-violet-700"></div>
              <div className="w-4 h-4 rounded-sm bg-violet-400"></div>
            </div>
            <p className="text-xs text-gray-600 group-hover:text-purple-600">Elegant</p>
          </button>

          {/* Warm Orange */}
          <button
            onClick={() => {
              onBusinessUpdate({ 
                ...businessData, 
                page_primary_color: '#F59E0B',
                page_secondary_color: '#B45309', 
                page_accent_color: '#FCD34D'
              });
            }}
            className="group p-3 bg-gray-50 rounded-lg border border-gray-200 hover:border-orange-300 hover:bg-orange-50 transition-all"
            title="Warm Orange"
          >
            <div className="flex space-x-1 mb-2">
              <div className="w-4 h-4 rounded-sm bg-amber-500"></div>
              <div className="w-4 h-4 rounded-sm bg-amber-700"></div>
              <div className="w-4 h-4 rounded-sm bg-amber-400"></div>
            </div>
            <p className="text-xs text-gray-600 group-hover:text-orange-600">Warm</p>
          </button>

          {/* Bold Red */}
          <button
            onClick={() => {
              onBusinessUpdate({ 
                ...businessData, 
                page_primary_color: '#EF4444',
                page_secondary_color: '#B91C1C', 
                page_accent_color: '#F87171'
              });
            }}
            className="group p-3 bg-gray-50 rounded-lg border border-gray-200 hover:border-red-300 hover:bg-red-50 transition-all"
            title="Bold Red"
          >
            <div className="flex space-x-1 mb-2">
              <div className="w-4 h-4 rounded-sm bg-red-500"></div>
              <div className="w-4 h-4 rounded-sm bg-red-700"></div>
              <div className="w-4 h-4 rounded-sm bg-red-400"></div>
            </div>
            <p className="text-xs text-gray-600 group-hover:text-red-600">Bold</p>
          </button>

          {/* Classic Gray */}
          <button
            onClick={() => {
              onBusinessUpdate({ 
                ...businessData, 
                page_primary_color: '#6B7280',
                page_secondary_color: '#374151', 
                page_accent_color: '#9CA3AF'
              });
            }}
            className="group p-3 bg-gray-50 rounded-lg border border-gray-200 hover:border-gray-400 hover:bg-gray-100 transition-all"
            title="Classic Gray"
          >
            <div className="flex space-x-1 mb-2">
              <div className="w-4 h-4 rounded-sm bg-gray-500"></div>
              <div className="w-4 h-4 rounded-sm bg-gray-700"></div>
              <div className="w-4 h-4 rounded-sm bg-gray-400"></div>
            </div>
            <p className="text-xs text-gray-600 group-hover:text-gray-700">Classic</p>
          </button>
        </div>
      </div>

      {/* Custom Colors Section */}
      <div className="border-t border-gray-200 pt-6">
        <h4 className="text-sm font-medium text-gray-700 mb-4">🎯 Custom Colors</h4>
        <div className="grid md:grid-cols-3 gap-6">
          {/* Primary Color */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Primary Color
              <span className="ml-1 text-xs text-gray-500">(Main brand color)</span>
            </label>
            <div className="flex items-center space-x-3">
              <input
                type="color"
                value={businessData?.page_primary_color || '#3B82F6'}
                onChange={(e) => onBusinessUpdate({ ...businessData, page_primary_color: e.target.value })}
                className="w-14 h-12 border border-gray-300 rounded-lg cursor-pointer shadow-sm"
              />
              <input
                type="text"
                value={businessData?.page_primary_color || '#3B82F6'}
                onChange={(e) => onBusinessUpdate({ ...businessData, page_primary_color: e.target.value })}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm text-gray-900"
                style={{ color: '#111827' }}
                placeholder="#3B82F6"
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">Used for main buttons, links, and highlights</p>
          </div>

          {/* Secondary Color */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Secondary Color
              <span className="ml-1 text-xs text-gray-500">(Supporting color)</span>
            </label>
            <div className="flex items-center space-x-3">
              <input
                type="color"
                value={businessData?.page_secondary_color || '#1E40AF'}
                onChange={(e) => onBusinessUpdate({ ...businessData, page_secondary_color: e.target.value })}
                className="w-14 h-12 border border-gray-300 rounded-lg cursor-pointer shadow-sm"
              />
              <input
                type="text"
                value={businessData?.page_secondary_color || '#1E40AF'}
                onChange={(e) => onBusinessUpdate({ ...businessData, page_secondary_color: e.target.value })}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm text-gray-900"
                style={{ color: '#111827' }}
                placeholder="#1E40AF"
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">Used for secondary elements and text links</p>
          </div>

          {/* Accent Color */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Accent Color
              <span className="ml-1 text-xs text-gray-500">(Hover effects)</span>
            </label>
            <div className="flex items-center space-x-3">
              <input
                type="color"
                value={businessData?.page_accent_color || '#60A5FA'}
                onChange={(e) => onBusinessUpdate({ ...businessData, page_accent_color: e.target.value })}
                className="w-14 h-12 border border-gray-300 rounded-lg cursor-pointer shadow-sm"
              />
              <input
                type="text"
                value={businessData?.page_accent_color || '#60A5FA'}
                onChange={(e) => onBusinessUpdate({ ...businessData, page_accent_color: e.target.value })}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm text-gray-900"
                style={{ color: '#111827' }}
                placeholder="#60A5FA"
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">Used for hover states and accents</p>
          </div>
        </div>
      </div>

      {/* Enhanced Color Preview */}
      <div className="mt-8 p-6 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-sm font-medium text-gray-700">🎨 Live Color Preview</h4>
          <div className="text-xs text-gray-500">See how your colors work together</div>
        </div>
        
        {/* Color Swatches */}
        <div className="flex space-x-4 mb-6">
          <div className="text-center">
            <div 
              className="w-20 h-16 rounded-lg border-4 border-white shadow-lg"
              style={{ backgroundColor: businessData?.page_primary_color || '#3B82F6' }}
            ></div>
            <p className="text-xs text-gray-600 mt-2 font-medium">Primary</p>
            <p className="text-xs text-gray-500 font-mono">{businessData?.page_primary_color || '#3B82F6'}</p>
          </div>
          <div className="text-center">
            <div 
              className="w-20 h-16 rounded-lg border-4 border-white shadow-lg"
              style={{ backgroundColor: businessData?.page_secondary_color || '#1E40AF' }}
            ></div>
            <p className="text-xs text-gray-600 mt-2 font-medium">Secondary</p>
            <p className="text-xs text-gray-500 font-mono">{businessData?.page_secondary_color || '#1E40AF'}</p>
          </div>
          <div className="text-center">
            <div 
              className="w-20 h-16 rounded-lg border-4 border-white shadow-lg"
              style={{ backgroundColor: businessData?.page_accent_color || '#60A5FA' }}
            ></div>
            <p className="text-xs text-gray-600 mt-2 font-medium">Accent</p>
            <p className="text-xs text-gray-500 font-mono">{businessData?.page_accent_color || '#60A5FA'}</p>
          </div>
        </div>

        {/* Preview Elements */}
        <div className="space-y-3">
          <div className="flex space-x-3">
            <button 
              className="px-4 py-2 rounded-lg text-white font-medium shadow-sm"
              style={{ backgroundColor: businessData?.page_primary_color || '#3B82F6' }}
            >
              Primary Button
            </button>
            <button 
              className="px-4 py-2 rounded-lg text-white font-medium shadow-sm"
              style={{ backgroundColor: businessData?.page_secondary_color || '#1E40AF' }}
            >
              Secondary Button
            </button>
            <button 
              className="px-4 py-2 rounded-lg text-white font-medium shadow-sm"
              style={{ backgroundColor: businessData?.page_accent_color || '#60A5FA' }}
            >
              Accent Button
            </button>
          </div>
          <div className="flex items-center space-x-4 text-sm">
            <span 
              className="font-medium hover:underline cursor-pointer"
              style={{ color: businessData?.page_primary_color || '#3B82F6' }}
            >
              Primary Link
            </span>
            <span 
              className="font-medium hover:underline cursor-pointer"
              style={{ color: businessData?.page_secondary_color || '#1E40AF' }}
            >
              Secondary Link
            </span>
            <span 
              className="font-medium hover:underline cursor-pointer"
              style={{ color: businessData?.page_accent_color || '#60A5FA' }}
            >
              Accent Link
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
);

// Display Options Tab Component
const DisplayOptionsTab = ({ businessData, onBusinessUpdate, changeActiveSection }: any) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
    <div className="flex items-center mb-6">
      <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg flex items-center justify-center mr-3">
        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
        </svg>
      </div>
      <div>
        <h3 className="text-lg font-semibold text-gray-900">Display Options</h3>
        <p className="text-sm text-gray-600">Control which sections appear on your booking page</p>
      </div>
    </div>

    <div className="space-y-4">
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
            onClick={() => changeActiveSection('general', 'hours')}
            className="px-3 py-1.5 text-xs bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors flex items-center space-x-1"
            title="Go to General Settings → Business Hours tab to edit operating hours"
          >
            <span>✏️</span>
            <span>Edit</span>
          </button>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={businessData?.page_show_hours ?? true}
              onChange={(e) => onBusinessUpdate({ ...businessData, page_show_hours: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
          </label>
        </div>
      </div>

      {/* Contact Info Toggle */}
      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
            <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
          </div>
          <div>
            <h4 className="font-medium text-gray-900">Show Contact Information</h4>
            <p className="text-sm text-gray-600">Display phone, email, and address details</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => changeActiveSection('general', 'info')}
            className="px-3 py-1.5 text-xs bg-green-100 text-green-700 rounded-md hover:bg-green-200 transition-colors flex items-center space-x-1"
            title="Go to General Settings → Business Info tab to edit contact information"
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

      {/* Reviews Toggle */}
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
            onClick={() => changeActiveSection('dashboard', 'reviews-section')}
            className="px-3 py-1.5 text-xs bg-yellow-100 text-yellow-700 rounded-md hover:bg-yellow-200 transition-colors flex items-center space-x-1"
            title="Go to Dashboard to view customer reviews"
          >
            <span>👀</span>
            <span>View</span>
          </button>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={businessData?.page_show_reviews ?? true}
              onChange={(e) => onBusinessUpdate({ ...businessData, page_show_reviews: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
          </label>
        </div>
      </div>

      {/* Special Offers Toggle */}
      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
            <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h4 className="font-medium text-gray-900">Show Special Offers</h4>
            <p className="text-sm text-gray-600">Display promotions and discounts</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => changeActiveSection('general', 'offers')}
            className="px-3 py-1.5 text-xs bg-red-100 text-red-700 rounded-md hover:bg-red-200 transition-colors flex items-center space-x-1"
            title="Go to General Settings → Special Offers tab to edit promotions and discounts"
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
            onClick={() => changeActiveSection('general', 'benefits')}
            className="px-3 py-1.5 text-xs bg-emerald-100 text-emerald-700 rounded-md hover:bg-emerald-200 transition-colors flex items-center space-x-1"
            title="Go to General Settings → Why Choose Us tab to edit benefits and advantages"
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
          <button
            onClick={() => setActiveTab('display')}
            className="px-3 py-1.5 text-xs bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors flex items-center space-x-1"
            title="Edit About Me content in Display Options tab"
          >
            <span>✏️</span>
            <span>Edit</span>
          </button>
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
            onClick={() => changeActiveSection('general', 'faq')}
            className="px-3 py-1.5 text-xs bg-purple-100 text-purple-700 rounded-md hover:bg-purple-200 transition-colors flex items-center space-x-1"
            title="Go to General Settings → FAQ tab to edit questions and answers"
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
          <button
            onClick={() => setActiveTab('display')}
            className="px-3 py-1.5 text-xs bg-green-100 text-green-700 rounded-md hover:bg-green-200 transition-colors flex items-center space-x-1"
            title="Edit Photo Gallery and upload photos in Display Options tab"
          >
            <span>✏️</span>
            <span>Edit</span>
          </button>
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
);

// Header Media Tab Component
const HeaderMediaTab = ({ businessData, onBusinessUpdate, skipItem, unskipItem, isItemSkipped }: any) => (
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
      <>
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                const imageUrl = URL.createObjectURL(file);
                onBusinessUpdate({ ...businessData, page_header_photo: imageUrl });
              }
            }}
            className="hidden"
            id="header-photo-upload"
          />
          
          {businessData?.page_header_photo ? (
            <div className="space-y-4">
              <img
                src={businessData.page_header_photo}
                alt="Header preview"
                className="max-h-40 mx-auto rounded-lg shadow-md"
              />
              <div className="flex space-x-3 justify-center">
                <label
                  htmlFor="header-photo-upload"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
                >
                  📤 Change Photo
                </label>
                <button
                  onClick={() => onBusinessUpdate({ ...businessData, page_header_photo: '' })}
                  className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                >
                  🗑️ Remove
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 mb-1">Upload Header Photo</h4>
                <p className="text-sm text-gray-600 mb-4">
                  Add a beautiful header image to make your booking page more engaging
                </p>
                <label
                  htmlFor="header-photo-upload"
                  className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
                >
                  📤 Choose Photo
                </label>
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 text-xs text-gray-500">
          <p>💡 Tip: Use high-quality images that represent your business well. Recommended size: 1200x400 pixels.</p>
        </div>
      </>
    )}

    {isItemSkipped('page_header_photo') && (
      <div className="text-center py-8 text-gray-500">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L5.636 5.636" />
          </svg>
        </div>
        <p className="text-sm">Header photo upload has been skipped</p>
        <p className="text-xs mt-1">Click "Unskip" above to enable photo upload</p>
      </div>
    )}
  </div>
);