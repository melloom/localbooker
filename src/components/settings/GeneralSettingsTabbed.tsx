import React, { useState, useEffect } from 'react';

interface GeneralSettingsProps {
  settings: any;
  updateSetting: (section: string, key: string, value: any) => void;
  updateNestedSetting: (section: string, subsection: string, key: string, value: any) => void;
  changeActiveSection: (section: 'general' | 'booking' | 'notifications' | 'billing' | 'page-customization' | 'integrations' | 'security' | 'services', subSection?: string) => void;
  initialTab?: string;
}

export default function GeneralSettingsTabbed({ settings, updateSetting, updateNestedSetting, changeActiveSection, initialTab }: GeneralSettingsProps) {
  const [activeTab, setActiveTab] = useState(initialTab || 'hours');

  // Update active tab when initialTab prop changes
  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const tabs = [
    {
      id: 'hours',
      name: 'Business Hours',
      icon: '🕐',
      description: 'Set operating hours'
    },
    {
      id: 'info',
      name: 'Business Info',
      icon: '📝',
      description: 'Description & details'
    },
    {
      id: 'benefits',
      name: 'Why Choose Us',
      icon: '✨',
      description: 'Benefits & advantages'
    },
    {
      id: 'faq',
      name: 'FAQ',
      icon: '❓',
      description: 'Questions & answers'
    },
    {
      id: 'offers',
      name: 'Special Offers',
      icon: '🎁',
      description: 'Promotions & discounts'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center pb-6 border-b border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">General Settings</h2>
        <p className="text-gray-600">Manage your business information, hours, and content</p>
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
        {/* Business Hours Tab */}
        {activeTab === 'hours' && (
          <BusinessHoursTab 
            settings={settings}
            updateNestedSetting={updateNestedSetting}
          />
        )}

        {/* Business Info Tab */}
        {activeTab === 'info' && (
          <BusinessInfoTab 
            settings={settings}
            updateSetting={updateSetting}
          />
        )}

        {/* Why Choose Us Tab */}
        {activeTab === 'benefits' && (
          <WhyChooseUsTab 
            settings={settings}
            updateSetting={updateSetting}
          />
        )}

        {/* FAQ Tab */}
        {activeTab === 'faq' && (
          <FAQTab 
            settings={settings}
            updateSetting={updateSetting}
          />
        )}

        {/* Special Offers Tab */}
        {activeTab === 'offers' && (
          <SpecialOffersTab 
            settings={settings}
            updateSetting={updateSetting}
          />
        )}
      </div>
    </div>
  );
}

// Business Hours Tab Component
const BusinessHoursTab = ({ settings, updateNestedSetting }: any) => {
  // Define the correct order of days
  const dayOrder = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  
  // Sort the business hours by the defined day order
  const sortedBusinessHours = dayOrder.map(day => ({
    day,
    hours: settings.business_hours[day as keyof typeof settings.business_hours]
  })).filter(item => item.hours); // Only include days that exist in settings

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center mb-6">
        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center mr-3">
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Business Hours</h3>
          <p className="text-sm text-gray-600">Set your available hours for each day of the week</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {sortedBusinessHours.map(({ day, hours }) => (
          <div 
            key={day} 
            className={`flex items-center space-x-4 p-4 border rounded-lg cursor-pointer transition-all hover:shadow-md ${
              hours.closed 
                ? 'border-gray-200 bg-gray-50' 
                : 'border-blue-200 bg-blue-50'
            }`}
            onClick={() => {
              // Toggle the day open/closed when clicking on the row
              updateNestedSetting('business_hours', day, 'closed', !hours.closed);
            }}
          >
            {/* Day name */}
            <div className="flex-1 min-w-[120px]">
              <span className="font-medium text-gray-900 capitalize">
                {day}
              </span>
            </div>

            {/* Open/Closed toggle */}
            <div 
              className="flex items-center space-x-2"
              onClick={(e) => e.stopPropagation()}
            >
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={!hours.closed}
                  onChange={(e) => {
                    e.stopPropagation();
                    updateNestedSetting('business_hours', day, 'closed', !e.target.checked);
                  }}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
              <span className={`text-sm font-medium ${
                hours.closed ? 'text-gray-500' : 'text-green-600'
              }`}>
                {hours.closed ? 'Closed' : 'Open'}
              </span>
            </div>

            {/* Time inputs - only show if not closed */}
            {!hours.closed && (
              <div 
                className="flex items-center space-x-2"
                onClick={(e) => e.stopPropagation()}
              >
                <input
                  type="time"
                  value={hours.open || '09:00'}
                  onChange={(e) => {
                    e.stopPropagation();
                    updateNestedSetting('business_hours', day, 'open', e.target.value);
                  }}
                  onClick={(e) => e.stopPropagation()}
                  onFocus={(e) => e.stopPropagation()}
                  className="px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900"
                  style={{ color: '#111827' }}
                />
                <span className="text-gray-500">to</span>
                <input
                  type="time"
                  value={hours.close || '17:00'}
                  onChange={(e) => {
                    e.stopPropagation();
                    updateNestedSetting('business_hours', day, 'close', e.target.value);
                  }}
                  onClick={(e) => e.stopPropagation()}
                  onFocus={(e) => e.stopPropagation()}
                  className="px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900"
                  style={{ color: '#111827' }}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h4 className="font-medium text-gray-900 mb-3">Quick Actions</h4>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              // Set all days to 9-5
              dayOrder.forEach(day => {
                if (settings.business_hours[day]) {
                  updateNestedSetting('business_hours', day, 'open', '09:00');
                  updateNestedSetting('business_hours', day, 'close', '17:00');
                  updateNestedSetting('business_hours', day, 'closed', false);
                }
              });
            }}
            className="px-3 py-1.5 text-xs bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors"
          >
            Set All 9AM-5PM
          </button>
          <button
            onClick={() => {
              // Close weekends
              ['saturday', 'sunday'].forEach(day => {
                if (settings.business_hours[day]) {
                  updateNestedSetting('business_hours', day, 'closed', true);
                }
              });
            }}
            className="px-3 py-1.5 text-xs bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
          >
            Close Weekends
          </button>
          <button
            onClick={() => {
              // Open all days
              dayOrder.forEach(day => {
                if (settings.business_hours[day]) {
                  updateNestedSetting('business_hours', day, 'closed', false);
                }
              });
            }}
            className="px-3 py-1.5 text-xs bg-green-100 text-green-700 rounded-md hover:bg-green-200 transition-colors"
          >
            Open All Days
          </button>
        </div>
      </div>
    </div>
  );
};

// Business Info Tab Component
const BusinessInfoTab = ({ settings, updateSetting }: any) => (
  <div className="space-y-6">
    {/* Business Description */}
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center mb-6">
        <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center mr-3">
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Business Description</h3>
          <p className="text-sm text-gray-600">Tell customers about your business and services</p>
        </div>
      </div>

      <textarea
        value={settings.general.business_description}
        onChange={(e) => updateSetting('general', 'business_description', e.target.value)}
        placeholder="Describe your business, services, and what customers can expect..."
        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 resize-none"
        rows={6}
      />
      <p className="text-xs text-gray-500 mt-2">
        This description helps customers understand what you offer and builds trust in your services.
      </p>
    </div>

    {/* Special Instructions */}
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center mb-6">
        <div className="w-10 h-10 bg-gradient-to-r from-amber-500 to-orange-500 rounded-lg flex items-center justify-center mr-3">
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Special Instructions</h3>
          <p className="text-sm text-gray-600">Important notes or instructions for customers</p>
        </div>
      </div>

      <textarea
        value={settings.general.special_instructions}
        onChange={(e) => updateSetting('general', 'special_instructions', e.target.value)}
        placeholder="Add any special instructions, requirements, or important notes for customers..."
        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 resize-none"
        rows={4}
      />
      <p className="text-xs text-gray-500 mt-2">
        These instructions will be displayed prominently to help customers prepare for their appointment.
      </p>
    </div>
  </div>
);

// Why Choose Us Tab Component
const WhyChooseUsTab = ({ settings, updateSetting }: any) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
    <div className="flex items-center mb-6">
      <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-lg flex items-center justify-center mr-3">
        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <div>
        <h3 className="text-lg font-semibold text-gray-900">Why Choose Us</h3>
        <p className="text-sm text-gray-600">Customize the benefits and advantages that make your business stand out</p>
      </div>
    </div>
    
    <div className="space-y-6">
      {/* Benefit 1 */}
      <div className="p-4 bg-gray-50 rounded-lg">
        <label className="block text-sm font-medium text-gray-700 mb-3">Benefit 1</label>
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Icon/Emoji</label>
            <input
              type="text"
              value={settings.general.why_choose_us_icon1 || '💎'}
              onChange={(e) => updateSetting('general', 'why_choose_us_icon1', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-center text-lg text-gray-900"
              style={{ color: '#111827' }}
              placeholder="💎"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Title</label>
            <input
              type="text"
              value={settings.general.why_choose_us_title1 || ''}
              onChange={(e) => updateSetting('general', 'why_choose_us_title1', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
              placeholder="e.g., Quality Service"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
            <input
              type="text"
              value={settings.general.why_choose_us_desc1 || ''}
              onChange={(e) => updateSetting('general', 'why_choose_us_desc1', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
              placeholder="Brief description of this benefit"
            />
          </div>
        </div>
      </div>

      {/* Benefit 2 */}
      <div className="p-4 bg-gray-50 rounded-lg">
        <label className="block text-sm font-medium text-gray-700 mb-3">Benefit 2</label>
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Icon/Emoji</label>
            <input
              type="text"
              value={settings.general.why_choose_us_icon2 || '⚡'}
              onChange={(e) => updateSetting('general', 'why_choose_us_icon2', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-center text-lg text-gray-900"
              style={{ color: '#111827' }}
              placeholder="⚡"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Title</label>
            <input
              type="text"
              value={settings.general.why_choose_us_title2 || ''}
              onChange={(e) => updateSetting('general', 'why_choose_us_title2', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
              placeholder="e.g., Fast Service"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
            <input
              type="text"
              value={settings.general.why_choose_us_desc2 || ''}
              onChange={(e) => updateSetting('general', 'why_choose_us_desc2', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
              placeholder="Brief description of this benefit"
            />
          </div>
        </div>
      </div>

      {/* Benefit 3 */}
      <div className="p-4 bg-gray-50 rounded-lg">
        <label className="block text-sm font-medium text-gray-700 mb-3">Benefit 3</label>
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Icon/Emoji</label>
            <input
              type="text"
              value={settings.general.why_choose_us_icon3 || '🏆'}
              onChange={(e) => updateSetting('general', 'why_choose_us_icon3', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-center text-lg text-gray-900"
              style={{ color: '#111827' }}
              placeholder="🏆"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Title</label>
            <input
              type="text"
              value={settings.general.why_choose_us_title3 || ''}
              onChange={(e) => updateSetting('general', 'why_choose_us_title3', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
              placeholder="e.g., Award Winning"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
            <input
              type="text"
              value={settings.general.why_choose_us_desc3 || ''}
              onChange={(e) => updateSetting('general', 'why_choose_us_desc3', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
              placeholder="Brief description of this benefit"
            />
          </div>
        </div>
      </div>
    </div>

    {/* Preview */}
    <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
      <h4 className="font-medium text-blue-900 mb-3">Preview</h4>
      <div className="grid md:grid-cols-3 gap-4">
        {[1, 2, 3].map(num => {
          const icon = settings.general[`why_choose_us_icon${num}`] || ['💎', '⚡', '🏆'][num - 1];
          const title = settings.general[`why_choose_us_title${num}`] || `Benefit ${num}`;
          const desc = settings.general[`why_choose_us_desc${num}`] || 'Add a description';
          
          return (
            <div key={num} className="text-center p-3 bg-white rounded-lg">
              <div className="text-2xl mb-2">{icon}</div>
              <h5 className="font-medium text-gray-900 mb-1">{title}</h5>
              <p className="text-sm text-gray-600">{desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  </div>
);

// FAQ Tab Component
const FAQTab = ({ settings, updateSetting }: any) => {
  const [faqItems, setFaqItems] = useState(() => {
    // Initialize with existing FAQ items
    const items = [];
    for (let i = 1; i <= 10; i++) {
      const question = settings.general[`faq_question${i}`];
      const answer = settings.general[`faq_answer${i}`];
      if (question || answer) {
        items.push({ id: i, question: question || '', answer: answer || '' });
      }
    }
    // If no items exist, add one empty item
    if (items.length === 0) {
      items.push({ id: 1, question: '', answer: '' });
    }
    return items;
  });

  // State for editing templates
  const [editingTemplate, setEditingTemplate] = useState<number | null>(null);
  const [templateEdit, setTemplateEdit] = useState({ question: '', answer: '' });
  const [savingTemplate, setSavingTemplate] = useState(false);
  
  // State for Quick Templates
  const [showQuickTemplates, setShowQuickTemplates] = useState(settings.general.show_quick_templates ?? true);
  const [enabledQuickTemplates, setEnabledQuickTemplates] = useState(settings.general.enabled_quick_templates ?? [0, 1, 2, 3]);
  
  // State for Custom FAQ toggles
  const [enabledCustomFaqs, setEnabledCustomFaqs] = useState(settings.general.enabled_custom_faqs ?? []);

  const addFaqItem = () => {
    const nextId = Math.max(...faqItems.map(item => item.id), 0) + 1;
    setFaqItems([...faqItems, { id: nextId, question: '', answer: '' }]);
  };

  const removeFaqItem = (id: number) => {
    const updatedItems = faqItems.filter(item => item.id !== id);
    setFaqItems(updatedItems);
    
    // Clear the settings for this FAQ item
    updateSetting('general', `faq_question${id}`, '');
    updateSetting('general', `faq_answer${id}`, '');
  };

  const clearAllFaqItems = () => {
    // Clear all FAQ items from state
    setFaqItems([]);
    
    // Clear all FAQ settings from database (1-10)
    for (let i = 1; i <= 10; i++) {
      updateSetting('general', `faq_question${i}`, '');
      updateSetting('general', `faq_answer${i}`, '');
    }
    
    // Clear enabled custom FAQs
    setEnabledCustomFaqs([]);
    updateSetting('general', 'enabled_custom_faqs', []);
    
    console.log('All FAQ items cleared');
  };

  const updateFaqItem = (id: number, field: 'question' | 'answer', value: string) => {
    setFaqItems(faqItems.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ));
    updateSetting('general', `faq_${field}${id}`, value);
  };

  // Template editing functions
  const startEditingTemplate = (template: { q: string; a: string }, index: number) => {
    setEditingTemplate(index);
    setTemplateEdit({ question: template.q, answer: template.a });
  };

  const saveEditedTemplate = async () => {
    if (editingTemplate !== null) {
      setSavingTemplate(true);
      
      try {
        // Add the new FAQ item to the state
        const newId = Math.max(...faqItems.map(item => item.id), 0) + 1;
        const newFaqItem = { id: newId, question: templateEdit.question, answer: templateEdit.answer };
        
        // Update local state
        setFaqItems([...faqItems, newFaqItem]);
        
        // Save to database immediately
        updateSetting('general', `faq_question${newId}`, templateEdit.question);
        updateSetting('general', `faq_answer${newId}`, templateEdit.answer);
        
        // Reset template editing state
        setEditingTemplate(null);
        setTemplateEdit({ question: '', answer: '' });
        
        console.log(`FAQ template saved to database: Question ${newId} and Answer ${newId}`);
        
        // Show success feedback
        setTimeout(() => {
          setSavingTemplate(false);
        }, 1000);
        
      } catch (error) {
        console.error('Error saving FAQ template:', error);
        setSavingTemplate(false);
      }
    }
  };

  const cancelEditingTemplate = () => {
    setEditingTemplate(null);
    setTemplateEdit({ question: '', answer: '' });
  };

  // Quick Templates functions
  const toggleQuickTemplates = (enabled: boolean) => {
    setShowQuickTemplates(enabled);
    updateSetting('general', 'show_quick_templates', enabled);
  };

  const toggleQuickTemplate = (templateIndex: number, enabled: boolean) => {
    const newEnabled = enabled 
      ? [...enabledQuickTemplates, templateIndex]
      : enabledQuickTemplates.filter((i: number) => i !== templateIndex);
    
    setEnabledQuickTemplates(newEnabled);
    updateSetting('general', 'enabled_quick_templates', newEnabled);
  };

  const toggleCustomFaq = (faqId: number, enabled: boolean) => {
    const newEnabled = enabled 
      ? [...enabledCustomFaqs, faqId]
      : enabledCustomFaqs.filter((id: number) => id !== faqId);
    
    setEnabledCustomFaqs(newEnabled);
    updateSetting('general', 'enabled_custom_faqs', newEnabled);
  };

  return (
    <div className="space-y-6">
      {/* Header with Enable/Disable Toggle */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-lg flex items-center justify-center mr-3">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Frequently Asked Questions</h3>
              <p className="text-sm text-gray-600">Create custom questions and answers to help your customers</p>
              {!settings.general.faq_enabled && (
                <p className="text-xs text-orange-600 mt-1">⚠️ FAQ is currently disabled. Toggle ON to show on your booking page.</p>
              )}
            </div>
          </div>
          
          {/* Enable/Disable Toggle */}
          <div className={`flex items-center space-x-3 ${!settings.general.faq_enabled ? 'bg-orange-50 p-3 rounded-lg border border-orange-200' : ''}`}>
            <span className={`text-sm ${settings.general.faq_enabled ? 'text-green-600' : 'text-orange-600'}`}>
              {settings.general.faq_enabled ? '✅ Enabled' : '⭕ Disabled'}
            </span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.general.faq_enabled ?? true}
                onChange={(e) => {
                  updateSetting('general', 'faq_enabled', e.target.checked);
                  console.log('FAQ enabled:', e.target.checked);
                }}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
            </label>
            {!settings.general.faq_enabled && (
              <span className="text-xs text-orange-600 font-medium">Click to enable</span>
            )}
          </div>
        </div>

        {/* FAQ Items List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-gray-900">FAQ Items ({faqItems.length})</h4>
            <div className="flex items-center space-x-2">
              {faqItems.length > 0 && (
                <button
                  onClick={clearAllFaqItems}
                  className="px-3 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors flex items-center space-x-1 text-sm"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  <span>Clear All</span>
                </button>
              )}
              <button
                onClick={addFaqItem}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                <span>Add FAQ</span>
              </button>
            </div>
          </div>

          {faqItems.map((item, index) => (
            <div key={item.id} className={`p-4 rounded-lg border border-gray-200 ${enabledCustomFaqs.includes(item.id) ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200 opacity-60'}`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <label className="block text-sm font-medium text-gray-700">FAQ #{item.id}</label>
                  <div className="flex items-center space-x-2">
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={enabledCustomFaqs.includes(item.id)}
                        onChange={(e) => toggleCustomFaq(item.id, e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-6 h-4 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-green-600"></div>
                    </label>
                    <span className={`text-xs ${enabledCustomFaqs.includes(item.id) ? 'text-green-600' : 'text-gray-500'}`}>
                      {enabledCustomFaqs.includes(item.id) ? 'ON' : 'OFF'}
                    </span>
                  </div>
                </div>
                {faqItems.length > 1 && (
                  <button
                    onClick={() => removeFaqItem(item.id)}
                    className="px-2 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors flex items-center space-x-1"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    <span>Remove</span>
                  </button>
                )}
              </div>
              
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Question</label>
                  <input
                    type="text"
                    value={item.question}
                    onChange={(e) => updateFaqItem(item.id, 'question', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900"
                    style={{ color: '#111827' }}
                    placeholder={`e.g., How do I book an appointment?`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Answer</label>
                  <textarea
                    value={item.answer}
                    onChange={(e) => updateFaqItem(item.id, 'answer', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 resize-none text-gray-900"
                    style={{ color: '#111827' }}
                    rows={3}
                    placeholder="Provide a clear, helpful answer to this question..."
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Templates */}
        <div className="mt-6 p-4 bg-purple-50 rounded-lg border border-purple-200">
          <div className="flex items-center justify-between mb-3">
            <h5 className="font-medium text-purple-900">🚀 Quick FAQ Templates</h5>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-purple-700">
                {showQuickTemplates ? '✅ Show Templates' : '⭕ Hide Templates'}
              </span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={showQuickTemplates}
                  onChange={(e) => toggleQuickTemplates(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
            </div>
          </div>
          
          {showQuickTemplates && (
            <>
              <p className="text-sm text-purple-700 mb-4">Click on any template to edit it before adding to your FAQ</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              { q: "How do I book an appointment?", a: "You can book an appointment by selecting a service, choosing your preferred date and time, and filling in your contact details. You'll receive a confirmation once scheduled." },
              { q: "What is your cancellation policy?", a: "Please contact us at least 24 hours before your appointment to avoid any cancellation fees. We understand that sometimes you need to reschedule." },
              { q: "Do you accept insurance?", a: "We accept most major insurance plans. Please contact us with your insurance information so we can verify coverage before your appointment." },
              { q: "What should I bring to my appointment?", a: "Please bring a valid ID and any relevant documentation. If you have insurance, please bring your insurance card." }
            ].map((template, idx) => (
              <div key={idx} className={`${enabledQuickTemplates.includes(idx) ? 'opacity-100' : 'opacity-50'}`}>
                {editingTemplate === idx ? (
                  // Edit mode
                  <div className="p-4 bg-white border border-purple-300 rounded-lg shadow-sm">
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-medium text-purple-700 mb-1">Question</label>
                        <input
                          type="text"
                          value={templateEdit.question}
                          onChange={(e) => setTemplateEdit({ ...templateEdit, question: e.target.value })}
                          className="w-full px-3 py-2 border border-purple-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 text-sm"
                          placeholder="Enter your question..."
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-purple-700 mb-1">Answer</label>
                        <textarea
                          value={templateEdit.answer}
                          onChange={(e) => setTemplateEdit({ ...templateEdit, answer: e.target.value })}
                          className="w-full px-3 py-2 border border-purple-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 text-sm resize-none"
                          rows={3}
                          placeholder="Enter your answer..."
                        />
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={saveEditedTemplate}
                          disabled={savingTemplate}
                          className={`px-3 py-1.5 text-white text-xs rounded-md transition-colors flex items-center space-x-1 ${
                            savingTemplate 
                              ? 'bg-purple-400 cursor-not-allowed' 
                              : 'bg-purple-600 hover:bg-purple-700'
                          }`}
                        >
                          {savingTemplate ? (
                            <>
                              <div className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin"></div>
                              <span>Saving...</span>
                            </>
                          ) : (
                            <>
                              <span>✓</span>
                              <span>Add to FAQ</span>
                            </>
                          )}
                        </button>
                        <button
                          onClick={cancelEditingTemplate}
                          disabled={savingTemplate}
                          className="px-3 py-1.5 bg-gray-200 text-gray-700 text-xs rounded-md hover:bg-gray-300 transition-colors disabled:opacity-50"
                        >
                          ✕ Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  // Display mode
                  <div className="p-3 bg-white border border-purple-200 rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="font-medium text-purple-900 text-sm mb-1">{template.q}</div>
                        <div className="text-xs text-purple-600 line-clamp-2 mb-2">{template.a}</div>
                      </div>
                      <div className="ml-2 flex flex-col items-center space-y-2">
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={enabledQuickTemplates.includes(idx)}
                            onChange={(e) => toggleQuickTemplate(idx, e.target.checked)}
                            className="sr-only peer"
                          />
                          <div className="w-6 h-4 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-purple-600"></div>
                        </label>
                        <span className="text-xs text-purple-600">
                          {enabledQuickTemplates.includes(idx) ? 'ON' : 'OFF'}
                        </span>
                      </div>
                    </div>
                    {enabledQuickTemplates.includes(idx) && (
                      <button
                        onClick={() => startEditingTemplate(template, idx)}
                        className="w-full text-xs text-purple-600 hover:text-purple-800 transition-colors border-t border-purple-100 pt-2"
                      >
                        Click to edit and add →
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
              </div>
            </>
          )}
          
          {/* Quick Templates Summary */}
          {showQuickTemplates && enabledQuickTemplates.length > 0 && (
            <div className="mt-4 p-3 bg-purple-50 border border-purple-200 rounded-lg">
              <h6 className="text-sm font-medium text-purple-900 mb-2">📋 Enabled Quick Templates:</h6>
              <div className="space-y-1">
                {[
                  "How do I book an appointment?",
                  "What is your cancellation policy?", 
                  "Do you accept insurance?",
                  "What should I bring to my appointment?"
                ].filter((_, idx) => enabledQuickTemplates.includes(idx)).map((template, idx) => (
                  <div key={idx} className="text-xs text-purple-700 flex items-center">
                    <span className="w-1.5 h-1.5 bg-purple-500 rounded-full mr-2"></span>
                    {template}
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Custom FAQ Summary */}
          {faqItems.filter(item => item.question && item.answer && enabledCustomFaqs.includes(item.id)).length > 0 && (
            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
              <h6 className="text-sm font-medium text-green-900 mb-2">✅ Enabled Custom FAQ Items:</h6>
              <div className="space-y-1">
                {faqItems.filter(item => item.question && item.answer && enabledCustomFaqs.includes(item.id)).map((item) => (
                  <div key={item.id} className="text-xs text-green-700 flex items-center">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-2"></span>
                    {item.question}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Enhanced Preview */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-medium text-gray-900">📋 FAQ Preview</h4>
          <span className="text-sm text-gray-500">
            {faqItems.filter(item => item.question && item.answer && enabledCustomFaqs.includes(item.id)).length} enabled FAQ items
          </span>
        </div>
        <p className="text-xs text-gray-500 mb-4">
          This is how your FAQ will appear on your booking page
          {showQuickTemplates && enabledQuickTemplates.length > 0 && (
            <span className="ml-2 text-purple-600">
              (including {enabledQuickTemplates.length} enabled quick template{enabledQuickTemplates.length > 1 ? 's' : ''})
            </span>
          )}
        </p>
        
        {!settings.general.faq_enabled ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L8.87 8.87m1.007 1.007l-.087.087m3.154 3.154L14.07 14.07m1.007-1.007l.087-.087M15.121 14.121L16.13 15.13" />
              </svg>
            </div>
            <p className="text-gray-500">FAQ section is disabled</p>
            <p className="text-xs text-gray-400 mt-1">Enable the toggle above to show FAQ on your booking page</p>
          </div>
        ) : faqItems.filter(item => item.question && item.answer && enabledCustomFaqs.includes(item.id)).length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <svg className="w-8 h-8 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <p className="text-gray-500">No FAQ items yet</p>
            <p className="text-xs text-gray-400 mt-1">Add your first FAQ above or use a quick template</p>
          </div>
        ) : (
          <div className="space-y-2">
            {faqItems.filter(item => item.question && item.answer && enabledCustomFaqs.includes(item.id)).map(item => (
              <div key={item.id} className="border border-gray-200 rounded-lg overflow-hidden bg-white">
                <div className="px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors">
                  <span className="font-medium text-gray-900 text-sm">
                    {item.question}
                  </span>
                </div>
                <div className="px-4 py-3 bg-white border-t border-gray-100">
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {item.answer}
                  </p>
                </div>
              </div>
            ))}
            {faqItems.filter(item => item.question && item.answer && enabledCustomFaqs.includes(item.id)).length === 0 && (
              <div className="text-center py-6 text-gray-500">
                <p className="text-sm">No enabled FAQ items yet</p>
                <p className="text-xs mt-1">Add questions and answers above and enable them to see them here</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// Special Offers Tab Component
const SpecialOffersTab = ({ settings, updateSetting }: any) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
    <div className="flex items-center mb-6">
      <div className="w-10 h-10 bg-gradient-to-r from-red-500 to-pink-500 rounded-lg flex items-center justify-center mr-3">
        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <div>
        <h3 className="text-lg font-semibold text-gray-900">Special Offers</h3>
        <p className="text-sm text-gray-600">Create promotions and discounts to attract customers</p>
      </div>
    </div>
    
    <div className="space-y-6">
      {/* Offer 1 */}
      <div className="p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center justify-between mb-4">
          <label className="block text-sm font-medium text-gray-700">Special Offer 1</label>
          <div className="flex items-center space-x-3">
            <span className="text-xs text-gray-600">
              {settings.general.special_offer_enabled1 ? '✅ Enabled' : '⭕ Disabled'}
            </span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.general.special_offer_enabled1 ?? true}
                onChange={(e) => updateSetting('general', 'special_offer_enabled1', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Offer Title</label>
            <input
              type="text"
              value={settings.general.special_offer_title1 || ''}
              onChange={(e) => updateSetting('general', 'special_offer_title1', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
              placeholder="e.g., First Visit 20% Off"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Discount/Value</label>
            <input
              type="text"
              value={settings.general.special_offer_value1 || ''}
              onChange={(e) => updateSetting('general', 'special_offer_value1', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
              placeholder="e.g., 20% OFF"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
            <textarea
              value={settings.general.special_offer_desc1 || ''}
              onChange={(e) => updateSetting('general', 'special_offer_desc1', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
              rows={2}
              placeholder="Details about this special offer..."
            />
          </div>
        </div>
      </div>

      {/* Offer 2 */}
      <div className="p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center justify-between mb-4">
          <label className="block text-sm font-medium text-gray-700">Special Offer 2</label>
          <div className="flex items-center space-x-3">
            <span className="text-xs text-gray-600">
              {settings.general.special_offer_enabled2 ? '✅ Enabled' : '⭕ Disabled'}
            </span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.general.special_offer_enabled2 ?? true}
                onChange={(e) => updateSetting('general', 'special_offer_enabled2', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Offer Title</label>
            <input
              type="text"
              value={settings.general.special_offer_title2 || ''}
              onChange={(e) => updateSetting('general', 'special_offer_title2', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
              placeholder="e.g., Refer a Friend"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Discount/Value</label>
            <input
              type="text"
              value={settings.general.special_offer_value2 || ''}
              onChange={(e) => updateSetting('general', 'special_offer_value2', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
              placeholder="e.g., $25 CREDIT"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
            <textarea
              value={settings.general.special_offer_desc2 || ''}
              onChange={(e) => updateSetting('general', 'special_offer_desc2', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
              rows={2}
              placeholder="Details about this special offer..."
            />
          </div>
        </div>
      </div>
    </div>

    {/* Editable Template Options */}
    <div className="mt-6 p-4 bg-gray-50 rounded-lg">
      <h4 className="font-medium text-gray-900 mb-4">🎯 Editable Template Options</h4>
      <p className="text-sm text-gray-600 mb-4">Customize these templates and apply them to your offers</p>
      
      <div className="grid md:grid-cols-2 gap-4 mb-4">
        {/* First Visit Template */}
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between mb-3">
            <h5 className="font-medium text-green-700">🟢 First Visit Template</h5>
            <button
              onClick={() => {
                const title = document.getElementById('template-first-title')?.value || 'First Visit Special';
                const value = document.getElementById('template-first-value')?.value || '20% OFF';
                const desc = document.getElementById('template-first-desc')?.value || 'New customers save 20% on their first service!';
                updateSetting('general', 'special_offer_title1', title);
                updateSetting('general', 'special_offer_value1', value);
                updateSetting('general', 'special_offer_desc1', desc);
              }}
              className="px-3 py-1 text-xs bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors"
            >
              Apply to Offer 1
            </button>
          </div>
          <div className="space-y-2">
            <input
              id="template-first-title"
              type="text"
              defaultValue="First Visit Special"
              className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-green-500 text-gray-900"
              style={{ color: '#111827' }}
              placeholder="Offer Title"
            />
            <input
              id="template-first-value"
              type="text"
              defaultValue="20% OFF"
              className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-green-500 text-gray-900"
              style={{ color: '#111827' }}
              placeholder="Discount Value"
            />
            <textarea
              id="template-first-desc"
              defaultValue="New customers save 20% on their first service!"
              rows={2}
              className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-green-500 resize-none text-gray-900"
              style={{ color: '#111827' }}
              placeholder="Description"
            />
          </div>
        </div>

        {/* Student Discount Template */}
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between mb-3">
            <h5 className="font-medium text-blue-700">🔵 Student Template</h5>
            <button
              onClick={() => {
                const title = document.getElementById('template-student-title')?.value || 'Student Discount';
                const value = document.getElementById('template-student-value')?.value || '15% OFF';
                const desc = document.getElementById('template-student-desc')?.value || 'Valid student ID required. Cannot be combined with other offers.';
                updateSetting('general', 'special_offer_title1', title);
                updateSetting('general', 'special_offer_value1', value);
                updateSetting('general', 'special_offer_desc1', desc);
              }}
              className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
            >
              Apply to Offer 1
            </button>
          </div>
          <div className="space-y-2">
            <input
              id="template-student-title"
              type="text"
              defaultValue="Student Discount"
              className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 text-gray-900"
              style={{ color: '#111827' }}
              placeholder="Offer Title"
            />
            <input
              id="template-student-value"
              type="text"
              defaultValue="15% OFF"
              className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 text-gray-900"
              style={{ color: '#111827' }}
              placeholder="Discount Value"
            />
            <textarea
              id="template-student-desc"
              defaultValue="Valid student ID required. Cannot be combined with other offers."
              rows={2}
              className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none text-gray-900"
              style={{ color: '#111827' }}
              placeholder="Description"
            />
          </div>
        </div>

        {/* Referral Template */}
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between mb-3">
            <h5 className="font-medium text-purple-700">🟣 Referral Template</h5>
            <button
              onClick={() => {
                const title = document.getElementById('template-referral-title')?.value || 'Refer a Friend';
                const value = document.getElementById('template-referral-value')?.value || '$25 CREDIT';
                const desc = document.getElementById('template-referral-desc')?.value || 'You and your friend both get $25 credit when they book their first service!';
                updateSetting('general', 'special_offer_title2', title);
                updateSetting('general', 'special_offer_value2', value);
                updateSetting('general', 'special_offer_desc2', desc);
              }}
              className="px-3 py-1 text-xs bg-purple-100 text-purple-700 rounded hover:bg-purple-200 transition-colors"
            >
              Apply to Offer 2
            </button>
          </div>
          <div className="space-y-2">
            <input
              id="template-referral-title"
              type="text"
              defaultValue="Refer a Friend"
              className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-purple-500 text-gray-900"
              style={{ color: '#111827' }}
              placeholder="Offer Title"
            />
            <input
              id="template-referral-value"
              type="text"
              defaultValue="$25 CREDIT"
              className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-purple-500 text-gray-900"
              style={{ color: '#111827' }}
              placeholder="Discount Value"
            />
            <textarea
              id="template-referral-desc"
              defaultValue="You and your friend both get $25 credit when they book their first service!"
              rows={2}
              className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-purple-500 resize-none text-gray-900"
              style={{ color: '#111827' }}
              placeholder="Description"
            />
          </div>
        </div>

        {/* Senior Discount Template */}
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between mb-3">
            <h5 className="font-medium text-yellow-700">🟡 Senior Template</h5>
            <button
              onClick={() => {
                const title = document.getElementById('template-senior-title')?.value || 'Senior Citizen Discount';
                const value = document.getElementById('template-senior-value')?.value || '10% OFF';
                const desc = document.getElementById('template-senior-desc')?.value || 'Available for customers 65 and older. Valid ID required.';
                updateSetting('general', 'special_offer_title2', title);
                updateSetting('general', 'special_offer_value2', value);
                updateSetting('general', 'special_offer_desc2', desc);
              }}
              className="px-3 py-1 text-xs bg-yellow-100 text-yellow-700 rounded hover:bg-yellow-200 transition-colors"
            >
              Apply to Offer 2
            </button>
          </div>
          <div className="space-y-2">
            <input
              id="template-senior-title"
              type="text"
              defaultValue="Senior Citizen Discount"
              className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-yellow-500 text-gray-900"
              style={{ color: '#111827' }}
              placeholder="Offer Title"
            />
            <input
              id="template-senior-value"
              type="text"
              defaultValue="10% OFF"
              className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-yellow-500 text-gray-900"
              style={{ color: '#111827' }}
              placeholder="Discount Value"
            />
            <textarea
              id="template-senior-desc"
              defaultValue="Available for customers 65 and older. Valid ID required."
              rows={2}
              className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-yellow-500 resize-none text-gray-900"
              style={{ color: '#111827' }}
              placeholder="Description"
            />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex justify-center space-x-3">
        <button
          onClick={() => {
            updateSetting('general', 'special_offer_title1', '');
            updateSetting('general', 'special_offer_value1', '');
            updateSetting('general', 'special_offer_desc1', '');
            updateSetting('general', 'special_offer_title2', '');
            updateSetting('general', 'special_offer_value2', '');
            updateSetting('general', 'special_offer_desc2', '');
          }}
          className="px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
        >
          Clear All Offers
        </button>
        <button
          onClick={() => {
            // Reset all templates to default values
            document.getElementById('template-first-title').value = 'First Visit Special';
            document.getElementById('template-first-value').value = '20% OFF';
            document.getElementById('template-first-desc').value = 'New customers save 20% on their first service!';
            document.getElementById('template-student-title').value = 'Student Discount';
            document.getElementById('template-student-value').value = '15% OFF';
            document.getElementById('template-student-desc').value = 'Valid student ID required. Cannot be combined with other offers.';
            document.getElementById('template-referral-title').value = 'Refer a Friend';
            document.getElementById('template-referral-value').value = '$25 CREDIT';
            document.getElementById('template-referral-desc').value = 'You and your friend both get $25 credit when they book their first service!';
            document.getElementById('template-senior-title').value = 'Senior Citizen Discount';
            document.getElementById('template-senior-value').value = '10% OFF';
            document.getElementById('template-senior-desc').value = 'Available for customers 65 and older. Valid ID required.';
          }}
          className="px-4 py-2 text-sm bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors"
        >
          Reset Templates
        </button>
      </div>
    </div>

    {/* Preview */}
    <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
      <h4 className="font-medium text-blue-900 mb-3">Preview</h4>
      <div className="grid md:grid-cols-2 gap-4">
        {[1, 2].map(num => {
          const title = settings.general[`special_offer_title${num}`] || '';
          const value = settings.general[`special_offer_value${num}`] || '';
          const desc = settings.general[`special_offer_desc${num}`] || '';
          const enabled = settings.general[`special_offer_enabled${num}`] ?? true;
          
          // Always show both preview cards, even if empty
          return (
            <div key={num} className={`bg-white p-4 rounded-lg border-2 ${enabled ? 'border-red-200' : 'border-gray-300'} ${!enabled ? 'opacity-50' : ''}`}>
              <div className="text-center">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium">Offer {num}</span>
                  <span className={`text-xs px-2 py-1 rounded-full ${enabled ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {enabled ? '✅ Enabled' : '⭕ Disabled'}
                  </span>
                </div>
                <h5 className={`font-bold text-lg mb-1 ${enabled ? 'text-red-600' : 'text-gray-400'}`}>
                  {title || `Special Offer ${num}`}
                </h5>
                <div className={`text-2xl font-bold mb-2 ${enabled ? 'text-red-500' : 'text-gray-400'}`}>
                  {value || 'Add Value'}
                </div>
                <p className={`text-sm ${enabled ? 'text-gray-600' : 'text-gray-400'}`}>
                  {desc || 'Add a description for this offer.'}
                </p>
                <div className="mt-2 text-xs text-gray-400">
                  {!enabled ? '🚫 Disabled - Toggle above to enable' : 
                   title || value || desc ? '✓ Content Added' : '⚪ Empty - Use templates above'}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  </div>
);