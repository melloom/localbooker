import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import {
  ChartBarIcon,
  ClockIcon,
  UserGroupIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  CalendarIcon,
  TrendingUpIcon,
  TrendingDownIcon,
  InformationCircleIcon,
  AdjustmentsHorizontalIcon,
  BellIcon
} from '@heroicons/react/24/outline';

interface CapacityManagementProps {
  businessId: string;
}

interface CapacityData {
  period: string;
  dateRange: {
    start: string;
    end: string;
  };
  capacityLimits: {
    daily: number;
    hourly: number;
    weekly: number;
    monthly: number;
  };
  analytics: {
    summary: {
      totalBookings: number;
      confirmedBookings: number;
      completedBookings: number;
      cancelledBookings: number;
      pendingBookings: number;
      totalRevenue: number;
      averageBookingValue: number;
      averageDailyUtilization: number;
      maxDailyUtilization: number;
      capacityEfficiency: {
        overall: number;
        peak: number;
        consistency: number;
        underutilized: number;
        overutilized: number;
      };
    };
    dailyStats: Array<{
      date: string;
      total: number;
      confirmed: number;
      completed: number;
      cancelled: number;
      pending: number;
      utilization: number;
      peakHour: string;
    }>;
    peakHours: Array<{
      hour: string;
      count: number;
      utilization: number;
    }>;
    peakDays: Array<{
      date: string;
      utilization: number;
      total: number;
    }>;
    insights: Array<{
      type: string;
      category: string;
      title: string;
      message: string;
      priority: string;
    }>;
  };
}

export default function CapacityManagement({ businessId }: CapacityManagementProps) {
  const [capacityData, setCapacityData] = useState<CapacityData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'quarter'>('week');
  const [alerts, setAlerts] = useState<any[]>([]);

  // Fetch capacity analytics
  const fetchCapacityData = async (period: string = selectedPeriod) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/capacity/analytics?businessId=${businessId}&period=${period}`);
      const data = await response.json();

      if (response.ok) {
        setCapacityData(data);
        setAlerts(data.analytics.insights.filter((insight: any) => insight.priority === 'high'));
      } else {
        console.error('Error fetching capacity data:', data.error);
      }
    } catch (error) {
      console.error('Error fetching capacity data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCapacityData();
  }, [businessId, selectedPeriod]);

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  // Get utilization color
  const getUtilizationColor = (utilization: number) => {
    if (utilization >= 90) return 'text-red-600 bg-red-100';
    if (utilization >= 75) return 'text-yellow-600 bg-yellow-100';
    if (utilization >= 50) return 'text-blue-600 bg-blue-100';
    return 'text-green-600 bg-green-100';
  };

  // Get insight icon and color
  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'error':
        return <ExclamationTriangleIcon className="h-5 w-5 text-red-600" />;
      case 'warning':
        return <ExclamationTriangleIcon className="h-5 w-5 text-yellow-600" />;
      case 'success':
        return <CheckCircleIcon className="h-5 w-5 text-green-600" />;
      default:
        return <InformationCircleIcon className="h-5 w-5 text-blue-600" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!capacityData) {
    return (
      <div className="text-center py-8">
        <ChartBarIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Capacity Data</h3>
        <p className="text-gray-600">Unable to load capacity analytics.</p>
      </div>
    );
  }

  const { analytics, capacityLimits } = capacityData;
  const { summary } = analytics;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium text-gray-900 flex items-center">
            <ChartBarIcon className="h-5 w-5 text-blue-600 mr-2" />
            Capacity Management & Analytics
          </h3>
          <p className="text-sm text-gray-600">
            Monitor and optimize your booking capacity
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          >
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
          </select>
          
          <button
            onClick={() => fetchCapacityData()}
            className="px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Alerts */}
      {alerts.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center mb-2">
            <BellIcon className="h-5 w-5 text-red-600 mr-2" />
            <h4 className="font-medium text-red-900">High Priority Alerts</h4>
          </div>
          <div className="space-y-2">
            {alerts.map((alert, index) => (
              <div key={index} className="flex items-start">
                {getInsightIcon(alert.type)}
                <div className="ml-2">
                  <p className="text-sm font-medium text-red-900">{alert.title}</p>
                  <p className="text-sm text-red-700">{alert.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <UserGroupIcon className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Bookings</p>
              <p className="text-2xl font-bold text-gray-900">{summary.totalBookings}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <TrendingUpIcon className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg. Utilization</p>
              <p className="text-2xl font-bold text-gray-900">{summary.averageDailyUtilization}%</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <ClockIcon className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Peak Utilization</p>
              <p className="text-2xl font-bold text-gray-900">{summary.maxDailyUtilization}%</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <ChartBarIcon className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(summary.totalRevenue)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Capacity Limits */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <AdjustmentsHorizontalIcon className="h-5 w-5 mr-2 text-indigo-600" />
          Current Capacity Limits
        </h4>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{capacityLimits.daily}</p>
            <p className="text-sm text-gray-600">Per Day</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{capacityLimits.hourly}</p>
            <p className="text-sm text-gray-600">Per Hour</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{capacityLimits.weekly}</p>
            <p className="text-sm text-gray-600">Per Week</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{capacityLimits.monthly}</p>
            <p className="text-sm text-gray-600">Per Month</p>
          </div>
        </div>
      </div>

      {/* Daily Utilization Chart */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <CalendarIcon className="h-5 w-5 mr-2 text-green-600" />
          Daily Utilization
        </h4>
        
        <div className="space-y-3">
          {analytics.dailyStats.map((day, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-4">
                <div className="text-sm font-medium text-gray-900">
                  {formatDate(day.date)}
                </div>
                <div className="text-sm text-gray-600">
                  {day.total} bookings
                </div>
                <div className="text-sm text-gray-600">
                  Peak: {day.peakHour}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <div className="text-sm font-medium text-gray-900">
                  {day.utilization}%
                </div>
                <div className={`px-2 py-1 rounded-full text-xs font-medium ${getUtilizationColor(day.utilization)}`}>
                  {day.utilization >= 90 ? 'High' : day.utilization >= 75 ? 'Medium' : day.utilization >= 50 ? 'Good' : 'Low'}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Peak Hours Analysis */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <ClockIcon className="h-5 w-5 mr-2 text-blue-600" />
          Peak Hours Analysis
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {analytics.peakHours.map((hour, index) => (
            <div key={index} className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center justify-between mb-2">
                <div className="text-lg font-bold text-blue-900">{hour.hour}</div>
                <div className="text-sm text-blue-600">{hour.utilization}%</div>
              </div>
              <div className="text-sm text-blue-700">
                {hour.count} bookings
              </div>
              <div className="w-full bg-blue-200 rounded-full h-2 mt-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full" 
                  style={{ width: `${hour.utilization}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Insights & Recommendations */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <InformationCircleIcon className="h-5 w-5 mr-2 text-purple-600" />
          Insights & Recommendations
        </h4>
        
        <div className="space-y-4">
          {analytics.insights.map((insight, index) => (
            <div key={index} className="flex items-start p-4 bg-gray-50 rounded-lg">
              <div className="flex-shrink-0">
                {getInsightIcon(insight.type)}
              </div>
              <div className="ml-3">
                <h5 className="text-sm font-medium text-gray-900">{insight.title}</h5>
                <p className="text-sm text-gray-600 mt-1">{insight.message}</p>
                <div className="mt-2">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    insight.priority === 'high' ? 'bg-red-100 text-red-800' :
                    insight.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {insight.priority} priority
                  </span>
                  <span className="ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                    {insight.category}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}