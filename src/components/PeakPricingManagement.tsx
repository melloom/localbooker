import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import {
  CurrencyDollarIcon,
  ClockIcon,
  CalendarIcon,
  ChartBarIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  PencilIcon,
  PlusIcon,
  TrashIcon,
  EyeIcon,
  InformationCircleIcon,
  AdjustmentsHorizontalIcon
} from '@heroicons/react/24/outline';

interface PeakPricingManagementProps {
  businessId: string;
}

interface PeakPricingRule {
  id: string;
  name: string;
  description?: string;
  days: number[]; // 0-6 for Sunday-Saturday
  startTime: string;
  endTime: string;
  pricingType: 'multiplier' | 'fixed';
  multiplier?: number;
  fixedAmount?: number;
  isActive: boolean;
  priority: number; // Higher number = higher priority
  createdAt: string;
  updatedAt: string;
}

interface PeakPricingAnalytics {
  totalRevenue: number;
  peakRevenue: number;
  peakRevenuePercentage: number;
  averagePeakMultiplier: number;
  mostProfitableHours: Array<{
    hour: string;
    revenue: number;
    bookings: number;
  }>;
  peakDaysPerformance: Array<{
    day: string;
    revenue: number;
    bookings: number;
    peakUtilization: number;
  }>;
}

export default function PeakPricingManagement({ businessId }: PeakPricingManagementProps) {
  const [pricingRules, setPricingRules] = useState<PeakPricingRule[]>([]);
  const [analytics, setAnalytics] = useState<PeakPricingAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedRule, setSelectedRule] = useState<PeakPricingRule | null>(null);
  const [editingRule, setEditingRule] = useState<Partial<PeakPricingRule>>({});

  // Fetch pricing rules
  const fetchPricingRules = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('peak_pricing_rules')
        .select('*')
        .eq('business_id', businessId)
        .order('priority', { ascending: false });

      if (error) {
        console.error('Error fetching pricing rules:', error);
        return;
      }

      setPricingRules(data || []);
    } catch (error) {
      console.error('Error fetching pricing rules:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch analytics
  const fetchAnalytics = async () => {
    try {
      const response = await fetch(`/api/pricing/peak/analytics?businessId=${businessId}`);
      const data = await response.json();

      if (response.ok) {
        setAnalytics(data);
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  };

  useEffect(() => {
    fetchPricingRules();
    fetchAnalytics();
  }, [businessId]);

  // Create new pricing rule
  const handleCreateRule = async () => {
    try {
      const { error } = await supabase
        .from('peak_pricing_rules')
        .insert({
          business_id: businessId,
          name: editingRule.name || 'New Peak Pricing Rule',
          description: editingRule.description || '',
          days: editingRule.days || [],
          start_time: editingRule.startTime || '09:00',
          end_time: editingRule.endTime || '17:00',
          pricing_type: editingRule.pricingType || 'multiplier',
          multiplier: editingRule.multiplier || 1.5,
          fixed_amount: editingRule.fixedAmount || 0,
          is_active: editingRule.isActive !== false,
          priority: editingRule.priority || 1
        });

      if (error) {
        console.error('Error creating pricing rule:', error);
        alert('Failed to create pricing rule');
        return;
      }

      setShowCreateModal(false);
      setEditingRule({});
      fetchPricingRules();
    } catch (error) {
      console.error('Error creating pricing rule:', error);
      alert('Failed to create pricing rule');
    }
  };

  // Update pricing rule
  const handleUpdateRule = async () => {
    if (!selectedRule) return;

    try {
      const { error } = await supabase
        .from('peak_pricing_rules')
        .update({
          name: editingRule.name || selectedRule.name,
          description: editingRule.description || selectedRule.description,
          days: editingRule.days || selectedRule.days,
          start_time: editingRule.startTime || selectedRule.startTime,
          end_time: editingRule.endTime || selectedRule.endTime,
          pricing_type: editingRule.pricingType || selectedRule.pricingType,
          multiplier: editingRule.multiplier || selectedRule.multiplier,
          fixed_amount: editingRule.fixedAmount || selectedRule.fixedAmount,
          is_active: editingRule.isActive !== undefined ? editingRule.isActive : selectedRule.isActive,
          priority: editingRule.priority || selectedRule.priority,
          updated_at: new Date().toISOString()
        })
        .eq('id', selectedRule.id);

      if (error) {
        console.error('Error updating pricing rule:', error);
        alert('Failed to update pricing rule');
        return;
      }

      setShowEditModal(false);
      setSelectedRule(null);
      setEditingRule({});
      fetchPricingRules();
    } catch (error) {
      console.error('Error updating pricing rule:', error);
      alert('Failed to update pricing rule');
    }
  };

  // Delete pricing rule
  const handleDeleteRule = async (ruleId: string) => {
    if (!confirm('Are you sure you want to delete this pricing rule?')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('peak_pricing_rules')
        .delete()
        .eq('id', ruleId);

      if (error) {
        console.error('Error deleting pricing rule:', error);
        alert('Failed to delete pricing rule');
        return;
      }

      fetchPricingRules();
    } catch (error) {
      console.error('Error deleting pricing rule:', error);
      alert('Failed to delete pricing rule');
    }
  };

  // Toggle rule active status
  const handleToggleActive = async (rule: PeakPricingRule) => {
    try {
      const { error } = await supabase
        .from('peak_pricing_rules')
        .update({ 
          is_active: !rule.isActive,
          updated_at: new Date().toISOString()
        })
        .eq('id', rule.id);

      if (error) {
        console.error('Error toggling rule status:', error);
        return;
      }

      fetchPricingRules();
    } catch (error) {
      console.error('Error toggling rule status:', error);
    }
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  // Format time range
  const formatTimeRange = (start: string, end: string) => {
    return `${start} - ${end}`;
  };

  // Format days
  const formatDays = (days: number[]) => {
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days.map(day => dayNames[day]).join(', ');
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium text-gray-900 flex items-center">
            <CurrencyDollarIcon className="h-5 w-5 text-yellow-600 mr-2" />
            Peak Pricing Management
          </h3>
          <p className="text-sm text-gray-600">
            Create and manage dynamic pricing rules for peak hours
          </p>
        </div>
        
        <button
          onClick={() => {
            setEditingRule({});
            setShowCreateModal(true);
          }}
          className="px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-yellow-500 text-sm flex items-center"
        >
          <PlusIcon className="h-4 w-4 mr-2" />
          Add Pricing Rule
        </button>
      </div>

      {/* Analytics Overview */}
      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <CurrencyDollarIcon className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Peak Revenue</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(analytics.peakRevenue)}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <ChartBarIcon className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Peak Revenue %</p>
                <p className="text-2xl font-bold text-gray-900">{analytics.peakRevenuePercentage.toFixed(1)}%</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <AdjustmentsHorizontalIcon className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Avg. Multiplier</p>
                <p className="text-2xl font-bold text-gray-900">{analytics.averagePeakMultiplier.toFixed(1)}x</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <ClockIcon className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Rules</p>
                <p className="text-2xl font-bold text-gray-900">{pricingRules.length}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pricing Rules */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h4 className="text-lg font-medium text-gray-900 flex items-center">
            <CalendarIcon className="h-5 w-5 mr-2 text-gray-600" />
            Pricing Rules
          </h4>
          <p className="text-sm text-gray-600 mt-1">
            Manage your dynamic pricing rules for different time periods
          </p>
        </div>

        {pricingRules.length === 0 ? (
          <div className="text-center py-8">
            <CurrencyDollarIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Pricing Rules</h3>
            <p className="text-gray-600 mb-4">Create your first peak pricing rule to get started.</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-yellow-500"
            >
              Create First Rule
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {pricingRules.map((rule) => (
              <div key={rule.id} className="p-6 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h5 className="text-lg font-medium text-gray-900">{rule.name}</h5>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        rule.isActive 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {rule.isActive ? 'Active' : 'Inactive'}
                      </span>
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        Priority {rule.priority}
                      </span>
                    </div>
                    
                    {rule.description && (
                      <p className="text-sm text-gray-600 mb-3">{rule.description}</p>
                    )}
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="font-medium text-gray-700">Days</p>
                        <p className="text-gray-600">{formatDays(rule.days)}</p>
                      </div>
                      
                      <div>
                        <p className="font-medium text-gray-700">Time Range</p>
                        <p className="text-gray-600">{formatTimeRange(rule.startTime, rule.endTime)}</p>
                      </div>
                      
                      <div>
                        <p className="font-medium text-gray-700">Pricing Type</p>
                        <p className="text-gray-600 capitalize">{rule.pricingType}</p>
                      </div>
                      
                      <div>
                        <p className="font-medium text-gray-700">Rate</p>
                        <p className="text-gray-600">
                          {rule.pricingType === 'multiplier' 
                            ? `${rule.multiplier}x multiplier`
                            : `${formatCurrency(rule.fixedAmount || 0)} addition`
                          }
                        </p>
                      </div>
                    </div>
                    
                    <div className="mt-3 text-xs text-gray-500">
                      Created {formatDate(rule.createdAt)} • Updated {formatDate(rule.updatedAt)}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2 ml-4">
                    <button
                      onClick={() => handleToggleActive(rule)}
                      className={`p-2 rounded-md ${
                        rule.isActive 
                          ? 'text-green-600 hover:text-green-800 hover:bg-green-50' 
                          : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
                      }`}
                      title={rule.isActive ? 'Deactivate' : 'Activate'}
                    >
                      <CheckCircleIcon className="h-4 w-4" />
                    </button>
                    
                    <button
                      onClick={() => {
                        setSelectedRule(rule);
                        setEditingRule(rule);
                        setShowEditModal(true);
                      }}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-md"
                      title="Edit Rule"
                    >
                      <PencilIcon className="h-4 w-4" />
                    </button>
                    
                    <button
                      onClick={() => handleDeleteRule(rule.id)}
                      className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-md"
                      title="Delete Rule"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Rule Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-xl bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Create Peak Pricing Rule</h3>
                <button
                  onClick={() => {
                    setShowCreateModal(false);
                    setEditingRule({});
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <ExclamationTriangleIcon className="h-6 w-6" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Rule Name</label>
                  <input
                    type="text"
                    value={editingRule.name || ''}
                    onChange={(e) => setEditingRule({ ...editingRule, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    placeholder="e.g., Weekend Peak Pricing"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <textarea
                    value={editingRule.description || ''}
                    onChange={(e) => setEditingRule({ ...editingRule, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    rows={3}
                    placeholder="Describe when this rule applies..."
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Start Time</label>
                    <input
                      type="time"
                      value={editingRule.startTime || '09:00'}
                      onChange={(e) => setEditingRule({ ...editingRule, startTime: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">End Time</label>
                    <input
                      type="time"
                      value={editingRule.endTime || '17:00'}
                      onChange={(e) => setEditingRule({ ...editingRule, endTime: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Apply to Days</label>
                  <div className="grid grid-cols-7 gap-2">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, index) => (
                      <label key={day} className="flex flex-col items-center">
                        <input
                          type="checkbox"
                          checked={editingRule.days?.includes(index) || false}
                          onChange={(e) => {
                            const currentDays = editingRule.days || [];
                            const newDays = e.target.checked 
                              ? [...currentDays, index]
                              : currentDays.filter(d => d !== index);
                            setEditingRule({ ...editingRule, days: newDays });
                          }}
                          className="h-4 w-4 text-yellow-600 focus:ring-yellow-500 border-gray-300 rounded"
                        />
                        <span className="text-xs text-gray-600 mt-1">{day}</span>
                      </label>
                    ))}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Pricing Type</label>
                  <select
                    value={editingRule.pricingType || 'multiplier'}
                    onChange={(e) => setEditingRule({ ...editingRule, pricingType: e.target.value as 'multiplier' | 'fixed' })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  >
                    <option value="multiplier">Percentage Multiplier</option>
                    <option value="fixed">Fixed Amount Addition</option>
                  </select>
                </div>
                
                {editingRule.pricingType === 'multiplier' ? (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Multiplier</label>
                    <input
                      type="number"
                      min="1"
                      max="5"
                      step="0.1"
                      value={editingRule.multiplier || 1.5}
                      onChange={(e) => setEditingRule({ ...editingRule, multiplier: parseFloat(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    />
                    <p className="text-xs text-gray-500 mt-1">e.g., 1.5 = 50% increase</p>
                  </div>
                ) : (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Fixed Amount</label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={editingRule.fixedAmount || 0}
                        onChange={(e) => setEditingRule({ ...editingRule, fixedAmount: parseFloat(e.target.value) })}
                        className="w-full px-3 py-2 pl-8 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                      />
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
                        <span className="text-gray-500 text-sm">$</span>
                      </div>
                    </div>
                  </div>
                )}
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={editingRule.priority || 1}
                    onChange={(e) => setEditingRule({ ...editingRule, priority: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">Higher numbers have higher priority</p>
                </div>
                
                <div>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={editingRule.isActive !== false}
                      onChange={(e) => setEditingRule({ ...editingRule, isActive: e.target.checked })}
                      className="h-4 w-4 text-yellow-600 focus:ring-yellow-500 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-700">Active</span>
                  </label>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => {
                    setShowCreateModal(false);
                    setEditingRule({});
                  }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateRule}
                  className="px-4 py-2 text-sm font-medium text-white bg-yellow-600 rounded-lg hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
                  Create Rule
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Rule Modal - Similar structure to Create Modal */}
      {showEditModal && selectedRule && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-xl bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Edit Peak Pricing Rule</h3>
                <button
                  onClick={() => {
                    setShowEditModal(false);
                    setSelectedRule(null);
                    setEditingRule({});
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <ExclamationTriangleIcon className="h-6 w-6" />
                </button>
              </div>
              
              {/* Similar form fields as create modal */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Rule Name</label>
                  <input
                    type="text"
                    value={editingRule.name || selectedRule.name}
                    onChange={(e) => setEditingRule({ ...editingRule, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  />
                </div>
                
                {/* Add other form fields similar to create modal */}
                {/* ... (similar structure) */}
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => {
                    setShowEditModal(false);
                    setSelectedRule(null);
                    setEditingRule({});
                  }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdateRule}
                  className="px-4 py-2 text-sm font-medium text-white bg-yellow-600 rounded-lg hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
                  Update Rule
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}