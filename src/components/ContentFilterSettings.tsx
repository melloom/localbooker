import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  ShieldCheckIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XCircleIcon,
  PlusIcon,
  TrashIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';

interface ContentFilterSettingsProps {
  businessId: string;
  onUpdate?: () => void;
}

interface FilterConfig {
  strictMode: boolean;
  allowModeration: boolean;
  customBlockedWords: string[];
  customAllowedWords: string[];
  autoApproveThreshold: number;
}

export default function ContentFilterSettings({ businessId, onUpdate }: ContentFilterSettingsProps) {
  const [config, setConfig] = useState<FilterConfig>({
    strictMode: false,
    allowModeration: true,
    customBlockedWords: [],
    customAllowedWords: [],
    autoApproveThreshold: 0.3
  });
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newBlockedWord, setNewBlockedWord] = useState('');
  const [newAllowedWord, setNewAllowedWord] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    loadFilterConfig();
  }, [businessId]);

  const loadFilterConfig = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('content_filter_config')
        .select('*')
        .eq('business_id', businessId)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
        console.error('Error loading filter config:', error);
        return;
      }

      if (data) {
        setConfig({
          strictMode: data.strict_mode || false,
          allowModeration: data.allow_moderation !== false,
          customBlockedWords: data.custom_blocked_words || [],
          customAllowedWords: data.custom_allowed_words || [],
          autoApproveThreshold: data.auto_approve_threshold || 0.3
        });
      }
    } catch (error) {
      console.error('Error loading filter config:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveFilterConfig = async () => {
    try {
      setSaving(true);
      
      const { error } = await supabase
        .from('content_filter_config')
        .upsert({
          business_id: businessId,
          strict_mode: config.strictMode,
          allow_moderation: config.allowModeration,
          custom_blocked_words: config.customBlockedWords,
          custom_allowed_words: config.customAllowedWords,
          auto_approve_threshold: config.autoApproveThreshold
        });

      if (error) {
        console.error('Error saving filter config:', error);
        alert('Failed to save content filter settings. Please try again.');
        return;
      }

      onUpdate?.();
      alert('Content filter settings saved successfully!');
    } catch (error) {
      console.error('Error saving filter config:', error);
      alert('Failed to save content filter settings. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const addBlockedWord = () => {
    if (newBlockedWord.trim() && !config.customBlockedWords.includes(newBlockedWord.trim().toLowerCase())) {
      setConfig({
        ...config,
        customBlockedWords: [...config.customBlockedWords, newBlockedWord.trim().toLowerCase()]
      });
      setNewBlockedWord('');
    }
  };

  const removeBlockedWord = (word: string) => {
    setConfig({
      ...config,
      customBlockedWords: config.customBlockedWords.filter(w => w !== word)
    });
  };

  const addAllowedWord = () => {
    if (newAllowedWord.trim() && !config.customAllowedWords.includes(newAllowedWord.trim().toLowerCase())) {
      setConfig({
        ...config,
        customAllowedWords: [...config.customAllowedWords, newAllowedWord.trim().toLowerCase()]
      });
      setNewAllowedWord('');
    }
  };

  const removeAllowedWord = (word: string) => {
    setConfig({
      ...config,
      customAllowedWords: config.customAllowedWords.filter(w => w !== word)
    });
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
      <div className="flex items-center space-x-3">
        <ShieldCheckIcon className="h-8 w-8 text-blue-600" />
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Content Filter Settings</h2>
          <p className="text-gray-600">Configure how content is filtered and moderated for your business</p>
        </div>
      </div>

      {/* Basic Settings */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Settings</h3>
        
        <div className="space-y-4">
          {/* Strict Mode */}
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <label className="text-sm font-medium text-gray-700">
                Strict Mode
              </label>
              <p className="text-sm text-gray-500">
                Enable stricter filtering to catch more potentially inappropriate content
              </p>
            </div>
            <button
              onClick={() => setConfig({ ...config, strictMode: !config.strictMode })}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                config.strictMode ? 'bg-blue-600' : 'bg-gray-200'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  config.strictMode ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Allow Moderation */}
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <label className="text-sm font-medium text-gray-700">
                Allow Manual Moderation
              </label>
              <p className="text-sm text-gray-500">
                Allow content to be reviewed manually instead of being automatically blocked
              </p>
            </div>
            <button
              onClick={() => setConfig({ ...config, allowModeration: !config.allowModeration })}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                config.allowModeration ? 'bg-blue-600' : 'bg-gray-200'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  config.allowModeration ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Auto-approve Threshold */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Auto-approve Threshold
            </label>
            <div className="flex items-center space-x-4">
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={config.autoApproveThreshold}
                onChange={(e) => setConfig({ ...config, autoApproveThreshold: parseFloat(e.target.value) })}
                className="flex-1"
              />
              <span className="text-sm text-gray-600 w-16">
                {Math.round(config.autoApproveThreshold * 100)}%
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Content with confidence below this threshold will be automatically approved
            </p>
          </div>
        </div>
      </div>

      {/* Custom Words */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Custom Word Lists</h3>
        
        {/* Custom Blocked Words */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Custom Blocked Words
          </label>
          <p className="text-sm text-gray-500 mb-3">
            Add words that should be blocked for your business specifically
          </p>
          
          <div className="flex space-x-2 mb-3">
            <input
              type="text"
              value={newBlockedWord}
              onChange={(e) => setNewBlockedWord(e.target.value)}
              placeholder="Enter word to block..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              onKeyPress={(e) => e.key === 'Enter' && addBlockedWord()}
            />
            <button
              onClick={addBlockedWord}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 flex items-center space-x-2"
            >
              <PlusIcon className="h-4 w-4" />
              <span>Add</span>
            </button>
          </div>
          
          {config.customBlockedWords.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {config.customBlockedWords.map((word, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-red-100 text-red-800"
                >
                  {word}
                  <button
                    onClick={() => removeBlockedWord(word)}
                    className="ml-2 text-red-600 hover:text-red-800"
                  >
                    <XCircleIcon className="h-4 w-4" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Custom Allowed Words */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Custom Allowed Words
          </label>
          <p className="text-sm text-gray-500 mb-3">
            Add words that should be allowed even if they might be flagged by the general filter
          </p>
          
          <div className="flex space-x-2 mb-3">
            <input
              type="text"
              value={newAllowedWord}
              onChange={(e) => setNewAllowedWord(e.target.value)}
              placeholder="Enter word to allow..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              onKeyPress={(e) => e.key === 'Enter' && addAllowedWord()}
            />
            <button
              onClick={addAllowedWord}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 flex items-center space-x-2"
            >
              <PlusIcon className="h-4 w-4" />
              <span>Add</span>
            </button>
          </div>
          
          {config.customAllowedWords.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {config.customAllowedWords.map((word, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-green-100 text-green-800"
                >
                  {word}
                  <button
                    onClick={() => removeAllowedWord(word)}
                    className="ml-2 text-green-600 hover:text-green-800"
                  >
                    <XCircleIcon className="h-4 w-4" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <InformationCircleIcon className="h-5 w-5 text-blue-600 mt-0.5" />
          <div className="text-sm text-blue-800">
            <p className="font-medium mb-1">How Content Filtering Works</p>
            <ul className="space-y-1 text-blue-700">
              <li>• Content is automatically scanned for inappropriate words and phrases</li>
              <li>• Business names and service names are checked against our comprehensive filter</li>
              <li>• Content with high confidence scores may be blocked or require moderation</li>
              <li>• You can customize the filter with your own blocked/allowed words</li>
              <li>• Strict mode increases sensitivity to catch more potential issues</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={saveFilterConfig}
          disabled={saving}
          className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center space-x-2"
        >
          {saving ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span>Saving...</span>
            </>
          ) : (
            <>
              <CheckCircleIcon className="h-4 w-4" />
              <span>Save Settings</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}