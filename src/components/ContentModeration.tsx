import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XCircleIcon,
  EyeIcon,
  ClockIcon,
  ShieldCheckIcon,
  ChatBubbleLeftRightIcon
} from '@heroicons/react/24/outline';

interface ModerationQueueItem {
  id: string;
  content: string;
  context: 'business_name' | 'service_name' | 'customer_name' | 'general';
  business_id: string;
  service_id?: string;
  user_id?: string;
  filter_result: {
    isApproved: boolean;
    confidence: number;
    reasons: string[];
    flaggedWords?: string[];
  };
  status: 'pending' | 'approved' | 'rejected' | 'escalated';
  moderator_notes?: string;
  created_at: string;
  businesses?: {
    name: string;
    slug: string;
  };
  services?: {
    name: string;
  };
}

interface ContentModerationProps {
  businessId?: string; // If provided, only show items for this business
  isAdmin?: boolean; // If true, show all businesses' content
}

export default function ContentModeration({ businessId, isAdmin = false }: ContentModerationProps) {
  const [queueItems, setQueueItems] = useState<ModerationQueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<ModerationQueueItem | null>(null);
  const [moderatorNotes, setModeratorNotes] = useState('');
  const [processing, setProcessing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');

  useEffect(() => {
    loadModerationQueue();
  }, [businessId, filter]);

  const loadModerationQueue = async () => {
    try {
      setLoading(true);
      
      let query = supabase
        .from('content_moderation_queue')
        .select(`
          *,
          businesses!inner(name, slug),
          services(name)
        `)
        .order('created_at', { ascending: false });

      // Filter by business if not admin
      if (!isAdmin && businessId) {
        query = query.eq('business_id', businessId);
      }

      // Filter by status
      if (filter !== 'all') {
        query = query.eq('status', filter);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error loading moderation queue:', error);
        return;
      }

      setQueueItems(data || []);
    } catch (error) {
      console.error('Error loading moderation queue:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleModerationDecision = async (itemId: string, decision: 'approved' | 'rejected') => {
    try {
      setProcessing(true);

      const response = await fetch('/api/content/moderate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: decision,
          queueItemId: itemId,
          moderatorNotes: moderatorNotes.trim() || undefined
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to process moderation decision');
      }

      // Reload the queue
      await loadModerationQueue();
      setSelectedItem(null);
      setModeratorNotes('');
      
    } catch (error) {
      console.error('Error processing moderation decision:', error);
      alert('Failed to process moderation decision. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const getContextLabel = (context: string) => {
    switch (context) {
      case 'business_name': return 'Business Name';
      case 'service_name': return 'Service Name';
      case 'customer_name': return 'Customer Name';
      default: return 'General';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'approved': return 'text-green-600 bg-green-100';
      case 'rejected': return 'text-red-600 bg-red-100';
      case 'escalated': return 'text-purple-600 bg-purple-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-red-600';
    if (confidence >= 0.5) return 'text-yellow-600';
    return 'text-green-600';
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
        <div className="flex items-center space-x-3">
          <ShieldCheckIcon className="h-8 w-8 text-blue-600" />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Content Moderation</h2>
            <p className="text-gray-600">Review and moderate flagged content</p>
          </div>
        </div>
        
        {/* Filter Tabs */}
        <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
          {[
            { key: 'pending', label: 'Pending', count: queueItems.filter(item => item.status === 'pending').length },
            { key: 'approved', label: 'Approved', count: queueItems.filter(item => item.status === 'approved').length },
            { key: 'rejected', label: 'Rejected', count: queueItems.filter(item => item.status === 'rejected').length },
            { key: 'all', label: 'All', count: queueItems.length }
          ].map(({ key, label, count }) => (
            <button
              key={key}
              onClick={() => setFilter(key as any)}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                filter === key
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {label} ({count})
            </button>
          ))}
        </div>
      </div>

      {/* Queue Items */}
      <div className="bg-white rounded-lg shadow">
        {queueItems.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <ShieldCheckIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>No content items found for the selected filter.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {queueItems.map((item) => (
              <div key={item.id} className="p-6 hover:bg-gray-50">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                        {item.status}
                      </span>
                      <span className="text-sm text-gray-500">
                        {getContextLabel(item.context)}
                      </span>
                      <span className={`text-sm font-medium ${getConfidenceColor(item.filter_result.confidence)}`}>
                        Confidence: {Math.round(item.filter_result.confidence * 100)}%
                      </span>
                    </div>
                    
                    <div className="mb-3">
                      <p className="text-lg font-medium text-gray-900 mb-1">
                        "{item.content}"
                      </p>
                      {item.businesses && (
                        <p className="text-sm text-gray-600">
                          Business: {item.businesses.name}
                        </p>
                      )}
                      {item.services && (
                        <p className="text-sm text-gray-600">
                          Service: {item.services.name}
                        </p>
                      )}
                    </div>

                    {item.filter_result.reasons.length > 0 && (
                      <div className="mb-3">
                        <p className="text-sm font-medium text-gray-700 mb-1">Flagged for:</p>
                        <ul className="text-sm text-gray-600 space-y-1">
                          {item.filter_result.reasons.map((reason, index) => (
                            <li key={index} className="flex items-center space-x-2">
                              <ExclamationTriangleIcon className="h-4 w-4 text-yellow-500" />
                              <span>{reason}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {item.filter_result.flaggedWords && item.filter_result.flaggedWords.length > 0 && (
                      <div className="mb-3">
                        <p className="text-sm font-medium text-gray-700 mb-1">Flagged words:</p>
                        <div className="flex flex-wrap gap-1">
                          {item.filter_result.flaggedWords.map((word, index) => (
                            <span key={index} className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded">
                              {word}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <p className="text-xs text-gray-500">
                      {new Date(item.created_at).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex space-x-2 ml-4">
                    <button
                      onClick={() => setSelectedItem(item)}
                      className="p-2 text-gray-400 hover:text-gray-600"
                      title="View details"
                    >
                      <EyeIcon className="h-5 w-5" />
                    </button>
                    
                    {item.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleModerationDecision(item.id, 'approved')}
                          disabled={processing}
                          className="p-2 text-green-600 hover:text-green-700 disabled:opacity-50"
                          title="Approve"
                        >
                          <CheckCircleIcon className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => handleModerationDecision(item.id, 'rejected')}
                          disabled={processing}
                          className="p-2 text-red-600 hover:text-red-700 disabled:opacity-50"
                          title="Reject"
                        >
                          <XCircleIcon className="h-5 w-5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Content Review</h3>
                <button
                  onClick={() => setSelectedItem(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircleIcon className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Content
                  </label>
                  <p className="text-lg font-medium text-gray-900 p-3 bg-gray-50 rounded">
                    "{selectedItem.content}"
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Context
                    </label>
                    <p className="text-sm text-gray-900">{getContextLabel(selectedItem.context)}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Confidence
                    </label>
                    <p className={`text-sm font-medium ${getConfidenceColor(selectedItem.filter_result.confidence)}`}>
                      {Math.round(selectedItem.filter_result.confidence * 100)}%
                    </p>
                  </div>
                </div>

                {selectedItem.businesses && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Business
                    </label>
                    <p className="text-sm text-gray-900">{selectedItem.businesses.name}</p>
                  </div>
                )}

                {selectedItem.filter_result.reasons.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Reasons for Flagging
                    </label>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {selectedItem.filter_result.reasons.map((reason, index) => (
                        <li key={index} className="flex items-start space-x-2">
                          <ExclamationTriangleIcon className="h-4 w-4 text-yellow-500 mt-0.5" />
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Moderator Notes
                  </label>
                  <textarea
                    value={moderatorNotes}
                    onChange={(e) => setModeratorNotes(e.target.value)}
                    placeholder="Add notes about your decision..."
                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    rows={3}
                  />
                </div>

                {selectedItem.status === 'pending' && (
                  <div className="flex space-x-3 pt-4">
                    <button
                      onClick={() => handleModerationDecision(selectedItem.id, 'approved')}
                      disabled={processing}
                      className="flex-1 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:opacity-50 flex items-center justify-center space-x-2"
                    >
                      <CheckCircleIcon className="h-5 w-5" />
                      <span>Approve</span>
                    </button>
                    <button
                      onClick={() => handleModerationDecision(selectedItem.id, 'rejected')}
                      disabled={processing}
                      className="flex-1 bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 disabled:opacity-50 flex items-center justify-center space-x-2"
                    >
                      <XCircleIcon className="h-5 w-5" />
                      <span>Reject</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}