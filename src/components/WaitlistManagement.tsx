import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import {
  UserGroupIcon,
  ClockIcon,
  EnvelopeIcon,
  PhoneIcon,
  CalendarIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XCircleIcon,
  BellIcon,
  TrashIcon,
  EyeIcon
} from '@heroicons/react/24/outline';

interface WaitlistEntry {
  id: string;
  service_name: string;
  customer_name: string;
  customer_email: string;
  customer_phone?: string;
  preferred_date?: string;
  preferred_time?: string;
  notes?: string;
  position: number;
  status: 'waiting' | 'notified' | 'converted' | 'expired' | 'cancelled';
  created_at: string;
  notified_at?: string;
  expires_at: string;
}

interface WaitlistManagementProps {
  businessId: string;
}

export default function WaitlistManagement({ businessId }: WaitlistManagementProps) {
  const [waitlist, setWaitlist] = useState<WaitlistEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEntry, setSelectedEntry] = useState<WaitlistEntry | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showNotifyModal, setShowNotifyModal] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [filterStatus, setFilterStatus] = useState<'all' | 'waiting' | 'notified' | 'converted' | 'expired' | 'cancelled'>('all');

  // Fetch waitlist entries
  const fetchWaitlist = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('waitlist')
        .select('*')
        .eq('business_id', businessId)
        .order('position', { ascending: true });

      if (error) {
        console.error('Error fetching waitlist:', error);
        return;
      }

      setWaitlist(data || []);
    } catch (error) {
      console.error('Error fetching waitlist:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWaitlist();
  }, [businessId]);

  // Filter waitlist entries
  const filteredWaitlist = waitlist.filter(entry => {
    if (filterStatus === 'all') return true;
    return entry.status === filterStatus;
  });

  // Handle notifying customer
  const handleNotifyCustomer = async (entry: WaitlistEntry) => {
    setUpdating(true);
    try {
      const { error } = await supabase
        .from('waitlist')
        .update({ 
          status: 'notified',
          notified_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('id', entry.id);

      if (error) {
        console.error('Error notifying customer:', error);
        alert('Failed to notify customer');
        return;
      }

      setWaitlist(prev => prev.map(item => 
        item.id === entry.id 
          ? { ...item, status: 'notified', notified_at: new Date().toISOString() }
          : item
      ));

      setShowNotifyModal(false);
      setSelectedEntry(null);
      
      // TODO: Send notification email
      console.log('Customer notified successfully');
    } catch (error) {
      console.error('Error notifying customer:', error);
      alert('Failed to notify customer');
    } finally {
      setUpdating(false);
    }
  };

  // Handle converting waitlist entry to booking
  const handleConvertToBooking = async (entry: WaitlistEntry) => {
    setUpdating(true);
    try {
      const { error } = await supabase
        .from('waitlist')
        .update({ 
          status: 'converted',
          updated_at: new Date().toISOString()
        })
        .eq('id', entry.id);

      if (error) {
        console.error('Error converting waitlist entry:', error);
        alert('Failed to convert to booking');
        return;
      }

      setWaitlist(prev => prev.map(item => 
        item.id === entry.id 
          ? { ...item, status: 'converted' }
          : item
      ));

      setShowDetailsModal(false);
      setSelectedEntry(null);
      
      // TODO: Create booking from waitlist entry
      console.log('Waitlist entry converted to booking successfully');
    } catch (error) {
      console.error('Error converting waitlist entry:', error);
      alert('Failed to convert to booking');
    } finally {
      setUpdating(false);
    }
  };

  // Handle removing from waitlist
  const handleRemoveFromWaitlist = async (entry: WaitlistEntry) => {
    if (!confirm('Are you sure you want to remove this customer from the waitlist?')) {
      return;
    }

    setUpdating(true);
    try {
      const { error } = await supabase
        .from('waitlist')
        .update({ 
          status: 'cancelled',
          updated_at: new Date().toISOString()
        })
        .eq('id', entry.id);

      if (error) {
        console.error('Error removing from waitlist:', error);
        alert('Failed to remove from waitlist');
        return;
      }

      setWaitlist(prev => prev.map(item => 
        item.id === entry.id 
          ? { ...item, status: 'cancelled' }
          : item
      ));

      setShowDetailsModal(false);
      setSelectedEntry(null);
      
      console.log('Customer removed from waitlist successfully');
    } catch (error) {
      console.error('Error removing from waitlist:', error);
      alert('Failed to remove from waitlist');
    } finally {
      setUpdating(false);
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  // Format time
  const formatTime = (timeString: string) => {
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'waiting':
        return 'bg-yellow-100 text-yellow-800';
      case 'notified':
        return 'bg-blue-100 text-blue-800';
      case 'converted':
        return 'bg-green-100 text-green-800';
      case 'expired':
        return 'bg-gray-100 text-gray-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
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
          <h3 className="text-lg font-medium text-gray-900 flex items-center">
            <UserGroupIcon className="h-5 w-5 text-purple-600 mr-2" />
            Waitlist Management
          </h3>
          <p className="text-sm text-gray-600">
            Manage customer waitlist entries ({filteredWaitlist.length} total)
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
          >
            <option value="all">All Entries</option>
            <option value="waiting">Waiting</option>
            <option value="notified">Notified</option>
            <option value="converted">Converted</option>
            <option value="expired">Expired</option>
            <option value="cancelled">Cancelled</option>
          </select>
          
          <button
            onClick={fetchWaitlist}
            className="px-3 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Waitlist Entries */}
      <div className="bg-white rounded-lg border border-gray-200">
        {filteredWaitlist.length === 0 ? (
          <div className="text-center py-8">
            <UserGroupIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No waitlist entries</h3>
            <p className="text-gray-600">
              {filterStatus === 'all' 
                ? 'No customers have joined the waitlist yet.'
                : `No customers with status "${filterStatus}".`
              }
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredWaitlist.map((entry) => (
              <div key={entry.id} className="p-4 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                        #{entry.position}
                      </span>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(entry.status)}`}>
                        {entry.status}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{entry.customer_name}</p>
                        <p className="text-sm text-gray-600">{entry.service_name}</p>
                      </div>
                      
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <div className="flex items-center">
                          <EnvelopeIcon className="h-4 w-4 mr-1" />
                          {entry.customer_email}
                        </div>
                        {entry.customer_phone && (
                          <div className="flex items-center">
                            <PhoneIcon className="h-4 w-4 mr-1" />
                            {entry.customer_phone}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <div className="flex items-center">
                          <CalendarIcon className="h-4 w-4 mr-1" />
                          {formatDate(entry.created_at)}
                        </div>
                        {entry.preferred_date && (
                          <div className="flex items-center">
                            <ClockIcon className="h-4 w-4 mr-1" />
                            {formatDate(entry.preferred_date)}
                            {entry.preferred_time && ` at ${formatTime(entry.preferred_time)}`}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2 ml-4">
                    <button
                      onClick={() => {
                        setSelectedEntry(entry);
                        setShowDetailsModal(true);
                      }}
                      className="p-2 text-gray-400 hover:text-gray-600"
                      title="View Details"
                    >
                      <EyeIcon className="h-4 w-4" />
                    </button>
                    
                    {entry.status === 'waiting' && (
                      <button
                        onClick={() => {
                          setSelectedEntry(entry);
                          setShowNotifyModal(true);
                        }}
                        className="p-2 text-blue-600 hover:text-blue-800"
                        title="Notify Customer"
                      >
                        <BellIcon className="h-4 w-4" />
                      </button>
                    )}
                    
                    {entry.status === 'waiting' && (
                      <button
                        onClick={() => handleConvertToBooking(entry)}
                        className="p-2 text-green-600 hover:text-green-800"
                        title="Convert to Booking"
                      >
                        <CheckCircleIcon className="h-4 w-4" />
                      </button>
                    )}
                    
                    <button
                      onClick={() => handleRemoveFromWaitlist(entry)}
                      className="p-2 text-red-600 hover:text-red-800"
                      title="Remove from Waitlist"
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

      {/* Details Modal */}
      {showDetailsModal && selectedEntry && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-xl bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Waitlist Entry Details</h3>
                <button
                  onClick={() => {
                    setShowDetailsModal(false);
                    setSelectedEntry(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircleIcon className="h-6 w-6" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Customer</label>
                  <p className="text-sm text-gray-900">{selectedEntry.customer_name}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Email</label>
                  <p className="text-sm text-gray-900">{selectedEntry.customer_email}</p>
                </div>
                
                {selectedEntry.customer_phone && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Phone</label>
                    <p className="text-sm text-gray-900">{selectedEntry.customer_phone}</p>
                  </div>
                )}
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Service</label>
                  <p className="text-sm text-gray-900">{selectedEntry.service_name}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Position</label>
                  <p className="text-sm text-gray-900">#{selectedEntry.position}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Status</label>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedEntry.status)}`}>
                    {selectedEntry.status}
                  </span>
                </div>
                
                {selectedEntry.preferred_date && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Preferred Date/Time</label>
                    <p className="text-sm text-gray-900">
                      {formatDate(selectedEntry.preferred_date)}
                      {selectedEntry.preferred_time && ` at ${formatTime(selectedEntry.preferred_time)}`}
                    </p>
                  </div>
                )}
                
                {selectedEntry.notes && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Notes</label>
                    <p className="text-sm text-gray-900">{selectedEntry.notes}</p>
                  </div>
                )}
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Joined</label>
                  <p className="text-sm text-gray-900">{formatDate(selectedEntry.created_at)}</p>
                </div>
                
                {selectedEntry.notified_at && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Last Notified</label>
                    <p className="text-sm text-gray-900">{formatDate(selectedEntry.notified_at)}</p>
                  </div>
                )}
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => {
                    setShowDetailsModal(false);
                    setSelectedEntry(null);
                  }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notify Modal */}
      {showNotifyModal && selectedEntry && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-xl bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                  <BellIcon className="h-5 w-5 text-blue-600 mr-2" />
                  Notify Customer
                </h3>
                <button
                  onClick={() => {
                    setShowNotifyModal(false);
                    setSelectedEntry(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircleIcon className="h-6 w-6" />
                </button>
              </div>
              
              <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-800 mb-2">
                  Are you sure you want to notify this customer about availability?
                </p>
                <div className="text-sm text-blue-700">
                  <p><strong>Customer:</strong> {selectedEntry.customer_name}</p>
                  <p><strong>Service:</strong> {selectedEntry.service_name}</p>
                  <p><strong>Position:</strong> #{selectedEntry.position}</p>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setShowNotifyModal(false);
                    setSelectedEntry(null);
                  }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleNotifyCustomer(selectedEntry)}
                  disabled={updating}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  {updating ? 'Notifying...' : 'Notify Customer'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}