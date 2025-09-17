import React from 'react';

interface GeneralSettingsProps {
  settings: any;
  updateSetting: (section: string, key: string, value: any) => void;
  updateNestedSetting: (section: string, subsection: string, key: string, value: any) => void;
  changeActiveSection: (section: 'general' | 'booking' | 'notifications' | 'billing' | 'page-customization' | 'integrations' | 'security' | 'services', subSection?: string) => void;
}

export default function GeneralSettings({ settings, updateSetting, updateNestedSetting, changeActiveSection }: GeneralSettingsProps) {
  // Define the correct order of days
  const dayOrder = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  
  // Sort the business hours by the defined day order
  const sortedBusinessHours = dayOrder.map(day => ({
    day,
    hours: settings.business_hours[day as keyof typeof settings.business_hours]
  })).filter(item => item.hours); // Only include days that exist in settings
  
  return (
    <div className="space-y-6">
      {/* Navigation Guide */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
        <h3 className="text-lg font-bold text-blue-900 mb-3">🧭 Navigation Guide</h3>
        <p className="text-gray-800 font-medium mb-4">Use the edit buttons in Page Customization to jump directly to these sections:</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
          <div className="flex items-center space-x-2">
            <span className="text-blue-600 text-lg">🕐</span>
            <span className="text-gray-900"><strong>Business Hours:</strong> <span className="text-gray-700">Set your operating hours</span></span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-blue-600 text-lg">🎁</span>
            <span className="text-gray-900"><strong>Special Offers:</strong> <span className="text-gray-700">Create promotions & discounts</span></span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-blue-600 text-lg">✨</span>
            <span className="text-gray-900"><strong>Why Choose Us:</strong> <span className="text-gray-700">Customize benefits & advantages</span></span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-blue-600 text-lg">❓</span>
            <span className="text-gray-900"><strong>FAQ Section:</strong> <span className="text-gray-700">Create custom questions & answers</span></span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-blue-600 text-lg">📝</span>
            <span className="text-gray-900"><strong>Business Info:</strong> <span className="text-gray-700">Description & special instructions</span></span>
          </div>
        </div>
      </div>

      <div id="business-hours-section">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Business Hours</h3>
        <p className="text-sm text-gray-600 mb-4">Set your available hours for each day of the week</p>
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
              <div className="w-24">
                <span className={`text-sm font-medium capitalize ${
                  hours.closed ? 'text-gray-500' : 'text-blue-700'
                }`}>
                  {day}
                </span>
              </div>
              
              <div className="flex items-center space-x-4">
                <label className="flex items-center cursor-pointer" onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    checked={!hours.closed}
                    onChange={(e) => {
                      updateNestedSetting('business_hours', day, 'closed', !e.target.checked);
                    }}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <span className={`ml-2 text-sm ${hours.closed ? 'text-gray-500' : 'text-blue-700'}`}>
                    {hours.closed ? 'Closed' : 'Open'}
                  </span>
                </label>
                
                {!hours.closed && (
                  <div className="flex items-center space-x-2">
                    <input
                      type="time"
                      value={hours.open}
                      onChange={(e) => {
                        e.stopPropagation();
                        updateNestedSetting('business_hours', day, 'open', e.target.value);
                      }}
                      className="px-3 py-2 border-2 border-blue-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black bg-white cursor-pointer hover:border-blue-400 transition-colors focus:bg-blue-50 focus:border-blue-500"
                      style={{ minWidth: '120px', color: '#000000', fontSize: '14px', fontWeight: '500' }}
                      onClick={(e) => e.stopPropagation()}
                      title={`Click to edit ${day} opening time`}
                    />
                    <span className="text-blue-600 font-medium">to</span>
                    <input
                      type="time"
                      value={hours.close}
                      onChange={(e) => {
                        e.stopPropagation();
                        updateNestedSetting('business_hours', day, 'close', e.target.value);
                      }}
                      className="px-3 py-2 border-2 border-blue-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black bg-white cursor-pointer hover:border-blue-400 transition-colors focus:bg-blue-50 focus:border-blue-500"
                      style={{ minWidth: '120px', color: '#000000', fontSize: '14px', fontWeight: '500' }}
                      onClick={(e) => e.stopPropagation()}
                      title={`Click to edit ${day} closing time`}
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Holidays & Closures</h3>
        
        {/* Pre-made Holiday Selection */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Quick Add Common Holidays</label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {[
              'New Year\'s Day',
              'Martin Luther King Jr. Day',
              'Presidents\' Day',
              'Memorial Day',
              'Independence Day',
              'Labor Day',
              'Columbus Day',
              'Veterans Day',
              'Thanksgiving Day',
              'Christmas Day',
              'Easter Sunday',
              'Good Friday',
              'Black Friday',
              'Cyber Monday',
              'Valentine\'s Day',
              'St. Patrick\'s Day',
              'Mother\'s Day',
              'Father\'s Day',
              'Halloween'
            ].map((holiday) => (
              <button
                key={holiday}
                type="button"
                onClick={() => {
                  const current = settings.general.holidays_closures;
                  const newText = current ? `${current}\n• Closed on ${holiday}` : `• Closed on ${holiday}`;
                  updateSetting('general', 'holidays_closures', newText);
                }}
                className="px-3 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50 hover:border-gray-400 transition-colors text-gray-700"
              >
                {holiday}
              </button>
            ))}
          </div>
        </div>

        {/* Closure Type Tags */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Quick Add Closure Types</label>
          <div className="flex flex-wrap gap-2">
            {[
              'Weather Emergency',
              'Staff Training',
              'Equipment Maintenance',
              'Personal Day',
              'Vacation',
              'Sick Day',
              'Power Outage',
              'Renovation'
            ].map((closureType) => (
              <button
                key={closureType}
                type="button"
                onClick={() => {
                  const current = settings.general.holidays_closures;
                  const newText = current ? `${current}\n• ${closureType}` : `• ${closureType}`;
                  updateSetting('general', 'holidays_closures', newText);
                }}
                className="px-3 py-2 text-sm border border-blue-300 rounded-md hover:bg-blue-50 hover:border-blue-400 transition-colors text-blue-700 bg-blue-50"
              >
                {closureType}
              </button>
            ))}
          </div>
        </div>

        {/* Special Hours Options */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Quick Add Special Hours</label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {[
              'Summer Hours: Mon-Fri 8AM-4PM',
              'Winter Hours: Mon-Fri 9AM-5PM',
              'Holiday Hours: 10AM-2PM',
              'Weekend Hours: 9AM-3PM',
              'Early Bird Special: 7AM-9AM',
              'Late Night: 5PM-8PM'
            ].map((specialHours) => (
              <button
                key={specialHours}
                type="button"
                onClick={() => {
                  const current = settings.general.holidays_closures;
                  const newText = current ? `${current}\n• ${specialHours}` : `• ${specialHours}`;
                  updateSetting('general', 'holidays_closures', newText);
                }}
                className="px-3 py-2 text-sm border border-green-300 rounded-md hover:bg-green-50 hover:border-green-400 transition-colors text-green-700 bg-green-50"
              >
                {specialHours}
              </button>
            ))}
          </div>
        </div>

        {/* Manual Entry */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Custom Holidays & Closures</label>
          <textarea
            value={settings.general.holidays_closures}
            onChange={(e) => updateSetting('general', 'holidays_closures', e.target.value)}
            placeholder="Add custom holidays, closures, or special hours here... (You can also use the quick-add buttons above)"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
            rows={4}
          />
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={() => updateSetting('general', 'holidays_closures', '')}
              className="px-3 py-1 text-sm border border-red-300 rounded-md hover:bg-red-50 hover:border-red-400 transition-colors text-red-700"
            >
              Clear All
            </button>
            <p className="text-sm text-gray-500">This information will be displayed to customers when they book appointments</p>
          </div>
        </div>
      </div>
      
      <div id="business-info-section">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Business Description</h3>
        <textarea
          value={settings.general.business_description}
          onChange={(e) => updateSetting('general', 'business_description', e.target.value)}
          placeholder="Describe your business, services, and what customers can expect..."
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
          rows={3}
        />
      </div>
      
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Special Instructions</h3>
        <textarea
          value={settings.general.special_instructions}
          onChange={(e) => updateSetting('general', 'special_instructions', e.target.value)}
          placeholder="Any special instructions for customers (e.g., 'Please arrive 10 minutes early', 'Bring ID for first visit')..."
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 text-gray-900"
          rows={3}
        />
      </div>

      {/* Why Choose Us Section */}
      <div id="why-choose-us-section">
        <h3 className="text-lg font-medium text-gray-900 mb-4">✨ Why Choose Us</h3>
        <p className="text-sm text-gray-600 mb-4">Customize the benefits and advantages that make your business stand out</p>
        
        <div className="space-y-4">
          {/* Benefit 1 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Benefit 1</label>
            <div className="flex items-center space-x-3">
              <input
                type="text"
                value={settings.general.why_choose_us_icon1 || '💎'}
                onChange={(e) => updateSetting('general', 'why_choose_us_icon1', e.target.value)}
                placeholder="💎"
                className="w-16 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 text-center"
              />
              <input
                type="text"
                value={settings.general.why_choose_us_title1 || 'Professional Service'}
                onChange={(e) => updateSetting('general', 'why_choose_us_title1', e.target.value)}
                placeholder="Professional Service"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
              />
            </div>
            <textarea
              value={settings.general.why_choose_us_desc1 || 'Top-tier quality guaranteed'}
              onChange={(e) => updateSetting('general', 'why_choose_us_desc1', e.target.value)}
              placeholder="Describe this benefit..."
              className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
              rows={2}
            />
          </div>

          {/* Benefit 2 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Benefit 2</label>
            <div className="flex items-center space-x-3">
              <input
                type="text"
                value={settings.general.why_choose_us_icon2 || '🚀'}
                onChange={(e) => updateSetting('general', 'why_choose_us_icon2', e.target.value)}
                placeholder="🚀"
                className="w-16 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 text-center"
              />
              <input
                type="text"
                value={settings.general.why_choose_us_title2 || 'Fast & Reliable'}
                onChange={(e) => updateSetting('general', 'why_choose_us_title2', e.target.value)}
                placeholder="Fast & Reliable"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
              />
            </div>
            <textarea
              value={settings.general.why_choose_us_desc2 || 'Quick turnaround times'}
              onChange={(e) => updateSetting('general', 'why_choose_us_desc2', e.target.value)}
              placeholder="Describe this benefit..."
              className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
              rows={2}
            />
          </div>

          {/* Benefit 3 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Benefit 3</label>
            <div className="flex items-center space-x-3">
              <input
                type="text"
                value={settings.general.why_choose_us_icon3 || '⭐'}
                onChange={(e) => updateSetting('general', 'why_choose_us_icon3', e.target.value)}
                placeholder="⭐"
                className="w-16 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 text-center"
              />
              <input
                type="text"
                value={settings.general.why_choose_us_title3 || 'Customer Focused'}
                onChange={(e) => updateSetting('general', 'why_choose_us_title3', e.target.value)}
                placeholder="Customer Focused"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
              />
            </div>
            <textarea
              value={settings.general.why_choose_us_desc3 || 'Your satisfaction is our priority'}
              onChange={(e) => updateSetting('general', 'why_choose_us_desc3', e.target.value)}
              placeholder="Describe this benefit..."
              className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
              rows={2}
            />
          </div>

          {/* Quick Preset Buttons */}
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Quick Presets</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {[
                { name: 'Professional', icon: '💎', title: 'Professional Service', desc: 'Expert-level quality and expertise' },
                { name: 'Reliable', icon: '🚀', title: 'Fast & Reliable', desc: 'Consistent and dependable service' },
                { name: 'Customer-First', icon: '⭐', title: 'Customer Focused', desc: 'Your needs come first' },
                { name: 'Quality', icon: '🏆', title: 'Premium Quality', desc: 'Highest standards in everything we do' },
                { name: 'Experience', icon: '🎯', title: 'Years of Experience', desc: 'Proven track record of success' },
                { name: 'Innovation', icon: '💡', title: 'Innovative Solutions', desc: 'Cutting-edge approaches and technology' }
              ].map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => {
                    updateSetting('general', 'why_choose_us_icon1', preset.icon);
                    updateSetting('general', 'why_choose_us_title1', preset.title);
                    updateSetting('general', 'why_choose_us_desc1', preset.desc);
                  }}
                  className="px-3 py-2 text-sm border border-emerald-300 rounded-md hover:bg-emerald-50 hover:border-emerald-400 transition-colors text-emerald-700 bg-emerald-50"
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* FAQ Section */}
      <div id="faq-section">
        <h3 className="text-lg font-medium text-gray-900 mb-4">❓ Frequently Asked Questions</h3>
        <p className="text-sm text-gray-600 mb-4">Create custom FAQ items to help answer common customer questions</p>
        
        <div className="space-y-4">
          {/* FAQ Item 1 */}
          <div className="p-4 border border-gray-200 rounded-lg bg-gray-50">
            <label className="block text-sm font-medium text-gray-700 mb-2">Question 1</label>
            <input
              type="text"
              value={settings.general.faq_question1 || ''}
              onChange={(e) => updateSetting('general', 'faq_question1', e.target.value)}
              placeholder="e.g., What services do you offer?"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 mb-3"
            />
            <label className="block text-sm font-medium text-gray-700 mb-2">Answer 1</label>
            <textarea
              value={settings.general.faq_answer1 || ''}
              onChange={(e) => updateSetting('general', 'faq_answer1', e.target.value)}
              placeholder="Provide a clear and helpful answer..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900"
              rows={3}
            />
          </div>

          {/* FAQ Item 2 */}
          <div className="p-4 border border-gray-200 rounded-lg bg-gray-50">
            <label className="block text-sm font-medium text-gray-700 mb-2">Question 2</label>
            <input
              type="text"
              value={settings.general.faq_question2 || ''}
              onChange={(e) => updateSetting('general', 'faq_question2', e.target.value)}
              placeholder="e.g., How do I book an appointment?"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 mb-3"
            />
            <label className="block text-sm font-medium text-gray-700 mb-2">Answer 2</label>
            <textarea
              value={settings.general.faq_answer2 || ''}
              onChange={(e) => updateSetting('general', 'faq_answer2', e.target.value)}
              placeholder="Provide a clear and helpful answer..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900"
              rows={3}
            />
          </div>

          {/* FAQ Item 3 */}
          <div className="p-4 border border-gray-200 rounded-lg bg-gray-50">
            <label className="block text-sm font-medium text-gray-700 mb-2">Question 3</label>
            <input
              type="text"
              value={settings.general.faq_question3 || ''}
              onChange={(e) => updateSetting('general', 'faq_question3', e.target.value)}
              placeholder="e.g., What is your cancellation policy?"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 mb-3"
            />
            <label className="block text-sm font-medium text-gray-700 mb-2">Answer 3</label>
            <textarea
              value={settings.general.faq_answer3 || ''}
              onChange={(e) => updateSetting('general', 'faq_answer3', e.target.value)}
              placeholder="Provide a clear and helpful answer..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900"
              rows={3}
            />
          </div>

          {/* Quick FAQ Presets */}
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Quick FAQ Presets</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {[
                { 
                  name: 'Services', 
                  q: 'What services do you offer?', 
                  a: 'We offer a comprehensive range of services tailored to meet your needs. Browse our service categories above to see all available options.' 
                },
                { 
                  name: 'Booking', 
                  q: 'How do I book an appointment?', 
                  a: 'Booking is easy! Simply select a service, choose your preferred date and time, and fill in your contact details. You\'ll receive a confirmation once your appointment is scheduled.' 
                },
                { 
                  name: 'Cancellation', 
                  q: 'What is your cancellation policy?', 
                  a: 'We understand that sometimes you need to reschedule. Please contact us at least 24 hours before your appointment to avoid any cancellation fees.' 
                },
                { 
                  name: 'Insurance', 
                  q: 'Do you accept insurance?', 
                  a: 'We accept most major insurance plans. Please contact us with your insurance information so we can verify coverage before your appointment.' 
                }
              ].map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => {
                    // Find the first empty FAQ slot
                    if (!settings.general.faq_question1) {
                      updateSetting('general', 'faq_question1', preset.q);
                      updateSetting('general', 'faq_answer1', preset.a);
                    } else if (!settings.general.faq_question2) {
                      updateSetting('general', 'faq_question2', preset.q);
                      updateSetting('general', 'faq_answer2', preset.a);
                    } else if (!settings.general.faq_question3) {
                      updateSetting('general', 'faq_question3', preset.a);
                      updateSetting('general', 'faq_answer3', preset.a);
                    }
                  }}
                  className="px-3 py-2 text-sm border border-purple-300 rounded-md hover:bg-purple-50 hover:border-purple-400 transition-colors text-purple-700 bg-purple-50"
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Special Offers Section */}
      <div id="special-offers-section">
        <div className="bg-gradient-to-r from-orange-50 to-pink-50 border border-orange-200 rounded-xl p-6 mb-6">
          <h3 className="text-xl font-bold text-gray-900 mb-2">🎁 Special Offers & Promotions</h3>
          <p className="text-gray-700">Create attractive promotions that will be prominently displayed to customers when they visit your booking page. These offers can significantly increase conversion rates!</p>
        </div>
        
        <div className="space-y-6">
          {/* Current Promotions */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Current Promotions</label>
            <div className="space-y-4">
              {[1, 2, 3].map((promoIndex) => (
                <div key={promoIndex} className="p-6 border-2 border-orange-200 rounded-xl bg-gradient-to-br from-orange-50 to-pink-50 shadow-sm hover:shadow-md transition-all duration-300">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                        <span className="text-white font-bold text-sm">{promoIndex}</span>
                      </div>
                      <h4 className="font-bold text-gray-900 text-lg">Promotion {promoIndex}</h4>
                    </div>
                    <div className="flex items-center space-x-2">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={settings.general?.[`promo${promoIndex}_enabled`] || false}
                          onChange={(e) => updateSetting('general', `promo${promoIndex}_enabled`, e.target.checked)}
                          className="h-5 w-5 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
                        />
                        <span className="ml-2 text-sm font-medium text-gray-700">Enable</span>
                      </label>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">🎯 Promotion Title</label>
                      <input
                        type="text"
                        value={settings.general?.[`promo${promoIndex}_title`] || ''}
                        onChange={(e) => updateSetting('general', `promo${promoIndex}_title`, e.target.value)}
                        placeholder="e.g., Summer Sale, New Customer Discount"
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-gray-900 transition-all duration-200"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">💰 Discount Amount</label>
                      <input
                        type="text"
                        value={settings.general?.[`promo${promoIndex}_discount`] || ''}
                        onChange={(e) => updateSetting('general', `promo${promoIndex}_discount`, e.target.value)}
                        placeholder="e.g., 20% OFF, $50 OFF"
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-gray-900 transition-all duration-200"
                      />
                    </div>
                  </div>
                  
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">📝 Description & Terms</label>
                    <textarea
                      value={settings.general?.[`promo${promoIndex}_description`] || ''}
                      onChange={(e) => updateSetting('general', `promo${promoIndex}_description`, e.target.value)}
                      placeholder="Describe your promotion, terms, and conditions..."
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-gray-900 transition-all duration-200"
                      rows={3}
                    />
                  </div>
                  
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">⏰ Valid Until</label>
                    <input
                      type="text"
                      value={settings.general?.[`promo${promoIndex}_valid_until`] || ''}
                      onChange={(e) => updateSetting('general', `promo${promoIndex}_valid_until`, e.target.value)}
                      placeholder="e.g., December 31, 2024, Limited Time"
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-gray-900 transition-all duration-200"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Preset Promotions */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm">⚡</span>
              </div>
              <h4 className="text-lg font-bold text-gray-900">Quick Preset Promotions</h4>
            </div>
            <p className="text-gray-700 mb-4">Click any preset below to instantly fill in a promotion with proven conversion rates!</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { name: 'New Customer', title: 'New Customer Discount', discount: '20% OFF', description: 'Welcome offer for first-time customers', valid_until: 'Limited Time', icon: '🆕' },
                { name: 'Seasonal Sale', title: 'Seasonal Sale', discount: '15% OFF', description: 'Special seasonal pricing on all services', valid_until: 'This Month Only', icon: '🌞' },
                { name: 'Bundle Deal', title: 'Service Bundle', discount: '25% OFF', description: 'Book multiple services and save big', valid_until: 'Limited Time', icon: '📦' },
                { name: 'Referral Bonus', title: 'Refer a Friend', discount: '$50 OFF', description: 'Get rewarded when you refer new customers', valid_until: 'Ongoing', icon: '👥' }
              ].map((preset, index) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => {
                    updateSetting('general', `promo${index + 1}_enabled`, true);
                    updateSetting('general', `promo${index + 1}_title`, preset.title);
                    updateSetting('general', `promo${index + 1}_discount`, preset.discount);
                    updateSetting('general', `promo${index + 1}_description`, preset.description);
                    updateSetting('general', `promo${index + 1}_valid_until`, preset.valid_until);
                  }}
                  className="p-4 text-left border-2 border-blue-300 rounded-xl hover:border-blue-500 hover:bg-blue-100 transition-all duration-300 transform hover:scale-105 bg-white"
                >
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-xl">{preset.icon}</span>
                    <div className="font-bold text-gray-900">{preset.name}</div>
                  </div>
                  <div className="text-sm text-gray-600 mb-1">{preset.title}</div>
                  <div className="text-sm text-blue-600 font-bold">{preset.discount}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Preview Section */}
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm">💡</span>
              </div>
              <h4 className="text-lg font-bold text-gray-900">How It Works</h4>
            </div>
            <div className="space-y-3 text-gray-700">
              <div className="flex items-start space-x-2">
                <span className="text-green-600 font-bold">1.</span>
                <p>When enabled, promotions automatically appear as a popup when customers visit your booking page</p>
              </div>
              <div className="flex items-start space-x-2">
                <span className="text-green-600 font-bold">2.</span>
                <p>Customers can view all active offers before making a booking decision</p>
              </div>
              <div className="flex items-start space-x-2">
                <span className="text-green-600 font-bold">3.</span>
                <p>Keep your offers current and compelling to maximize conversion rates!</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 