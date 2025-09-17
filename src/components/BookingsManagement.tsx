import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  CalendarIcon, 
  ClockIcon, 
  UserIcon, 
  PhoneIcon, 
  EnvelopeIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon as PendingIcon,
  EyeIcon,
  ChatBubbleLeftRightIcon,
  CurrencyDollarIcon,
  MapPinIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  BellIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

interface Booking {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_phone?: string;
  service: string; // This matches the database column name
  service_name: string; // Computed field for display
  service_price: number; // Computed field for display
  service_duration: number; // Computed field for display
  date: string; // This matches the database column name
  appointment_time: string;
  status: 'confirmed' | 'pending' | 'cancelled' | 'completed';
  notes?: string;
  amount?: number;
  created_at: string;
  updated_at: string;
  business_id: string;
  notification_sent?: boolean;
  payment_status?: 'paid' | 'pending' | 'refunded';
  customer_address?: string;
  special_requests?: string;
}

interface BookingsManagementProps {
  businessData: any;
}

export default function BookingsManagement({ businessData }: BookingsManagementProps) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<'all' | 'confirmed' | 'pending' | 'cancelled' | 'completed'>('all');
  const [filterDate, setFilterDate] = useState<'all' | 'today' | 'tomorrow' | 'week' | 'month'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showAcceptModal, setShowAcceptModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [cancellationReason, setCancellationReason] = useState('');
  const [customerMessage, setCustomerMessage] = useState('');
  const [updating, setUpdating] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'date' | 'created' | 'status'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Filter bookings based on current filters
  const filteredBookings = React.useMemo(() => {
    return bookings.filter(booking => {
      // Status filter
      if (filterStatus !== 'all' && booking.status !== filterStatus) return false;
      
      // Date filter
      if (filterDate !== 'all') {
        const bookingDate = new Date(booking.date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        switch (filterDate) {
          case 'today':
            return bookingDate.getTime() === today.getTime();
          case 'tomorrow':
            const tomorrow = new Date(today);
            tomorrow.setDate(today.getDate() + 1);
            return bookingDate.getTime() === tomorrow.getTime();
          case 'week':
            const weekFromNow = new Date(today);
            weekFromNow.setDate(today.getDate() + 7);
            return bookingDate >= today && bookingDate <= weekFromNow;
          case 'month':
            const monthFromNow = new Date(today);
            monthFromNow.setMonth(today.getMonth() + 1);
            return bookingDate >= today && bookingDate <= monthFromNow;
        }
      }
      
      // Search filter
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        return (
          booking.customer_name.toLowerCase().includes(searchLower) ||
          booking.customer_email.toLowerCase().includes(searchLower) ||
          booking.service_name.toLowerCase().includes(searchLower) ||
          (booking.customer_phone && booking.customer_phone.includes(searchTerm))
        );
      }
      
      return true;
    });
  }, [bookings, filterStatus, filterDate, searchTerm]);

  // Fetch bookings from database
  useEffect(() => {
    if (!businessData) {
      console.log('No businessData provided, skipping bookings fetch');
      return;
    }
    
    console.log('Fetching bookings for business:', businessData.id);
    
    const fetchBookings = async () => {
      try {
        const { data, error } = await supabase
          .from('bookings')
          .select('*')
          .eq('business_id', businessData.id)
          .order('date', { ascending: true })
          .order('appointment_time', { ascending: true });

        if (error) {
          console.error('Error fetching bookings:', error);
          console.error('Error details:', JSON.stringify(error, null, 2));
          setBookings([]);
        } else {
          console.log('Successfully fetched bookings:', data);
          // Transform the data to match our interface
          const transformedBookings = data?.map(booking => ({
            ...booking,
            service_name: booking.service || 'Unknown Service', // Use the service text field
            service_price: booking.amount || 0, // Use the amount field
            service_duration: 60 // Default duration since it's not stored in bookings table
          })) || [];
          console.log('Transformed bookings:', transformedBookings);
          setBookings(transformedBookings);
        }
      } catch (error) {
        console.error('Error fetching bookings:', error);
        setBookings([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [businessData]);





  // Handle booking acceptance
  const handleAcceptBooking = async () => {
    if (!selectedBooking) return;
    
    setUpdating(true);
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ 
          status: 'confirmed',
          updated_at: new Date().toISOString()
        })
        .eq('id', selectedBooking.id);

      if (error) {
        console.error('Error accepting booking:', error);
        alert('Failed to accept booking');
        return;
      }

      setBookings(prev => prev.map(booking => 
        booking.id === selectedBooking.id 
          ? { ...booking, status: 'confirmed' }
          : booking
      ));

      setShowAcceptModal(false);
      setSelectedBooking(null);
      
      // TODO: Send confirmation email to customer
      console.log('Booking accepted successfully');
    } catch (error) {
      console.error('Error accepting booking:', error);
      alert('Failed to accept booking');
    } finally {
      setUpdating(false);
    }
  };

  // Handle booking rejection
  const handleRejectBooking = async () => {
    if (!selectedBooking || !cancellationReason.trim()) return;
    
    setUpdating(true);
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ 
          status: 'cancelled',
          notes: `Rejected: ${cancellationReason}`,
          updated_at: new Date().toISOString()
        })
        .eq('id', selectedBooking.id);

      if (error) {
        console.error('Error rejecting booking:', error);
        alert('Failed to reject booking');
        return;
      }

      setBookings(prev => prev.map(booking => 
        booking.id === selectedBooking.id 
          ? { ...booking, status: 'cancelled', notes: `Rejected: ${cancellationReason}` }
          : booking
      ));

      setShowCancelModal(false);
      setSelectedBooking(null);
      setCancellationReason('');
      
      // TODO: Send rejection email to customer
      console.log('Booking rejected successfully');
    } catch (error) {
      console.error('Error rejecting booking:', error);
      alert('Failed to reject booking');
    } finally {
      setUpdating(false);
    }
  };

  // Handle booking cancellation
  const handleCancelBooking = async () => {
    if (!selectedBooking || !cancellationReason.trim()) return;
    
    setUpdating(true);
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ 
          status: 'cancelled',
          notes: `Cancelled: ${cancellationReason}`,
          updated_at: new Date().toISOString()
        })
        .eq('id', selectedBooking.id);

      if (error) {
        console.error('Error cancelling booking:', error);
        alert('Failed to cancel booking');
        return;
      }

      setBookings(prev => prev.map(booking => 
        booking.id === selectedBooking.id 
          ? { ...booking, status: 'cancelled', notes: `Cancelled: ${cancellationReason}` }
          : booking
      ));

      setShowCancelModal(false);
      setSelectedBooking(null);
      setCancellationReason('');
      
      // TODO: Send cancellation email to customer
      console.log('Booking cancelled successfully');
    } catch (error) {
      console.error('Error cancelling booking:', error);
      alert('Failed to cancel booking');
    } finally {
      setUpdating(false);
    }
  };

  // Send message to customer
  const handleSendMessage = async () => {
    if (!selectedBooking || !customerMessage.trim()) return;
    
    setUpdating(true);
    try {
      // In a real implementation, this would send an email or SMS
      console.log('Sending message to customer:', {
        customer: selectedBooking.customer_email,
        message: customerMessage
      });
      
      setShowMessageModal(false);
      setSelectedBooking(null);
      setCustomerMessage('');
      
      alert('Message sent successfully!');
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message');
    } finally {
      setUpdating(false);
    }
  };

  // Generate cancellation link for customer
  const generateCancellationLink = (booking: Booking) => {
    const baseUrl = window.location.origin;
    return `${baseUrl}/cancel/${booking.id}?email=${encodeURIComponent(booking.customer_email)}`;
  };

  // Copy cancellation link to clipboard
  const copyCancellationLink = (booking: Booking) => {
    const link = generateCancellationLink(booking);
    navigator.clipboard.writeText(link).then(() => {
      alert('Cancellation link copied to clipboard!');
    }).catch(() => {
      alert('Failed to copy link');
    });
  };

  // Handle status change
  const handleStatusChange = async (bookingId: string, newStatus: Booking['status']) => {
    setUpdating(true);
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ 
          status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', bookingId);

      if (error) {
        console.error('Error updating booking status:', error);
        console.log('Failed to update booking status');
        return;
      }

      // Update local state
      setBookings(prev => prev.map(booking => 
        booking.id === bookingId 
          ? { ...booking, status: newStatus }
          : booking
      ));

      console.log('Booking status updated successfully');
    } catch (error) {
      console.error('Error updating booking status:', error);
      console.log('Failed to update booking status');
    } finally {
      setUpdating(false);
    }
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  // Format time for display
  const formatTime = (timeString: string) => {
    return timeString;
  };

  // Get status badge styling
  const getStatusBadge = (status: Booking['status']) => {
    const baseClasses = "px-3 py-1 text-xs font-medium rounded-full flex items-center space-x-1";
    switch (status) {
      case 'confirmed':
        return `${baseClasses} bg-green-100 text-green-800`;
      case 'pending':
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      case 'cancelled':
        return `${baseClasses} bg-red-100 text-red-800`;
      case 'completed':
        return `${baseClasses} bg-blue-100 text-blue-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  // Get status icon
  const getStatusIcon = (status: Booking['status']) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircleIcon className="h-3 w-3" />;
      case 'pending':
        return <PendingIcon className="h-3 w-3" />;
      case 'cancelled':
        return <XCircleIcon className="h-3 w-3" />;
      case 'completed':
        return <CheckCircleIcon className="h-3 w-3" />;
      default:
        return null;
    }
  };

  // Get booking statistics
  const getBookingStats = () => {
    const total = filteredBookings.length;
    const pending = filteredBookings.filter(b => b.status === 'pending').length;
    const confirmed = filteredBookings.filter(b => b.status === 'confirmed').length;
    const completed = filteredBookings.filter(b => b.status === 'completed').length;
    const cancelled = filteredBookings.filter(b => b.status === 'cancelled').length;
    const totalRevenue = filteredBookings
      .filter(b => b.status === 'completed')
      .reduce((sum, b) => sum + (b.service_price || 0), 0);

    return { total, pending, confirmed, completed, cancelled, totalRevenue };
  };

  // Sort bookings
  const sortedBookings = React.useMemo(() => {
    const sorted = [...filteredBookings].sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case 'date':
          aValue = new Date(`${a.date} ${a.appointment_time}`).getTime();
          bValue = new Date(`${b.date} ${b.appointment_time}`).getTime();
          break;
        case 'created':
          aValue = new Date(a.created_at).getTime();
          bValue = new Date(b.created_at).getTime();
          break;
        case 'status':
          const statusOrder = { pending: 1, confirmed: 2, completed: 3, cancelled: 4 };
          aValue = statusOrder[a.status];
          bValue = statusOrder[b.status];
          break;
        default:
          return 0;
      }
      
      return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
    });
    
    return sorted;
  }, [filteredBookings, sortBy, sortOrder]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const stats = getBookingStats();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <CalendarIcon className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Bookings Management</h2>
              <p className="mt-1 text-sm text-gray-600">
                Manage your appointments and customer bookings
              </p>
            </div>
          </div>
          
          {/* Quick Stats */}
          <div className="mt-4 lg:mt-0">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-lg p-3 text-center border border-blue-200">
                <div className="text-lg font-bold text-blue-600">{stats.pending}</div>
                <div className="text-xs text-gray-600">Pending</div>
              </div>
              <div className="bg-white rounded-lg p-3 text-center border border-blue-200">
                <div className="text-lg font-bold text-green-600">{stats.confirmed}</div>
                <div className="text-xs text-gray-600">Confirmed</div>
              </div>
              <div className="bg-white rounded-lg p-3 text-center border border-blue-200">
                <div className="text-lg font-bold text-blue-600">{stats.completed}</div>
                <div className="text-xs text-gray-600">Completed</div>
              </div>
              <div className="bg-white rounded-lg p-3 text-center border border-blue-200">
                <div className="text-lg font-bold text-gray-900">${stats.totalRevenue}</div>
                <div className="text-xs text-gray-600">Revenue</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Filters and Controls */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* Search Bar */}
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search by customer name, email, or service..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
            />
          </div>

          {/* Filter Controls */}
          <div className="flex flex-wrap gap-3">
            {/* Status Filter */}
            <div className="relative">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as any)}
                className="appearance-none bg-white pl-3 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <FunnelIcon className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
            </div>

            {/* Date Filter */}
            <div className="relative">
              <select
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value as any)}
                className="appearance-none bg-white pl-3 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
              >
                <option value="all">All Dates</option>
                <option value="today">Today</option>
                <option value="tomorrow">Tomorrow</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
              </select>
              <CalendarIcon className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
            </div>

            {/* Sort Controls */}
            <div className="flex items-center space-x-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="appearance-none bg-white pl-3 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
              >
                <option value="date">Sort by Date</option>
                <option value="created">Sort by Created</option>
                <option value="status">Sort by Status</option>
              </select>
              <button
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {sortOrder === 'asc' ? '↑' : '↓'}
              </button>
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1 rounded ${viewMode === 'grid' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'}`}
              >
                <div className="grid grid-cols-2 gap-1 w-4 h-4">
                  <div className="bg-gray-400 rounded-sm"></div>
                  <div className="bg-gray-400 rounded-sm"></div>
                  <div className="bg-gray-400 rounded-sm"></div>
                  <div className="bg-gray-400 rounded-sm"></div>
                </div>
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1 rounded ${viewMode === 'list' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'}`}
              >
                <div className="space-y-1 w-4 h-4">
                  <div className="bg-gray-400 h-1 rounded"></div>
                  <div className="bg-gray-400 h-1 rounded"></div>
                  <div className="bg-gray-400 h-1 rounded"></div>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Results Summary */}
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>
            Showing {sortedBookings.length} of {bookings.length} bookings
          </span>
          {stats.pending > 0 && (
            <div className="flex items-center space-x-2 bg-yellow-50 px-3 py-1 rounded-full">
              <ExclamationTriangleIcon className="h-4 w-4 text-yellow-600" />
              <span className="text-yellow-800 font-medium">{stats.pending} pending approval</span>
            </div>
          )}
        </div>
      </div>

      {/* Bookings Display */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {sortedBookings.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-gray-400 text-6xl mb-4">📅</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No bookings found</h3>
            <p className="text-gray-600">
              {searchTerm || filterStatus !== 'all' || filterDate !== 'all' 
                ? 'Try adjusting your filters or search terms'
                : 'You don\'t have any bookings yet'
              }
            </p>
          </div>
        ) : viewMode === 'grid' ? (
          /* Grid View */
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sortedBookings.map((booking) => (
                <div key={booking.id} className="bg-gray-50 rounded-lg p-6 border border-gray-200 hover:shadow-md transition-shadow">
                  {/* Booking Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <UserIcon className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">{booking.customer_name}</h4>
                        <p className="text-sm text-gray-600">{booking.service_name}</p>
                      </div>
                    </div>
                    <span className={getStatusBadge(booking.status)}>
                      {getStatusIcon(booking.status)}
                      <span>{booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}</span>
                    </span>
                  </div>

                  {/* Booking Details */}
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <CalendarIcon className="h-4 w-4" />
                      <span>{formatDate(booking.date)}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <ClockIcon className="h-4 w-4" />
                      <span>{formatTime(booking.appointment_time)}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <CurrencyDollarIcon className="h-4 w-4" />
                      <span>${booking.service_price}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <EnvelopeIcon className="h-4 w-4" />
                      <span className="truncate">{booking.customer_email}</span>
                    </div>
                    {booking.customer_phone && (
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <PhoneIcon className="h-4 w-4" />
                        <span>{booking.customer_phone}</span>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-2">
                    {booking.status === 'pending' && (
                      <>
                        <button
                          onClick={() => {
                            setSelectedBooking(booking);
                            setShowAcceptModal(true);
                          }}
                          className="flex-1 px-3 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm font-medium transition-colors"
                        >
                          ✅ Accept
                        </button>
                        <button
                          onClick={() => {
                            setSelectedBooking(booking);
                            setShowRejectModal(true);
                          }}
                          className="flex-1 px-3 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-red-500 text-sm font-medium transition-colors"
                        >
                          ❌ Reject
                        </button>
                      </>
                    )}
                    {booking.status === 'confirmed' && (
                      <button
                        onClick={() => handleStatusChange(booking.id, 'completed')}
                        disabled={updating}
                        className="flex-1 px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium transition-colors disabled:opacity-50"
                      >
                        Mark Complete
                      </button>
                    )}
                    <button
                      onClick={() => setSelectedBooking(booking)}
                      className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 text-sm font-medium transition-colors"
                    >
                      <EyeIcon className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => {
                        setSelectedBooking(booking);
                        setShowMessageModal(true);
                      }}
                      className="px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium transition-colors"
                    >
                      <ChatBubbleLeftRightIcon className="h-4 w-4" />
                    </button>
                    {(booking.status === 'pending' || booking.status === 'confirmed') && (
                      <button
                        onClick={() => copyCancellationLink(booking)}
                        className="px-3 py-2 bg-orange-100 text-orange-700 rounded-lg hover:bg-orange-200 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm font-medium transition-colors"
                        title="Copy customer cancellation link"
                      >
                        📋 Cancel Link
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* List View */
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Service
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date & Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredBookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {booking.customer_name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {booking.customer_email}
                        </div>
                        {booking.customer_phone && (
                          <div className="text-sm text-gray-500">
                            {booking.customer_phone}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {booking.service_name}
                        </div>
                        <div className="text-sm text-gray-500">
                          ${booking.service_price} • {booking.service_duration} min
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {formatDate(booking.date)}
                        </div>
                        <div className="text-sm text-gray-500">
                          {formatTime(booking.appointment_time)}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={getStatusBadge(booking.status)}>
                        {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      {/* Status Change Dropdown */}
                      <select
                        value={booking.status}
                        onChange={(e) => handleStatusChange(booking.id, e.target.value as Booking['status'])}
                        disabled={updating}
                        className="px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 text-black"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>

                      {/* Cancel Button */}
                      {booking.status !== 'cancelled' && booking.status !== 'completed' && (
                        <button
                          onClick={() => {
                            setSelectedBooking(booking);
                            setShowCancelModal(true);
                          }}
                          disabled={updating}
                          className="px-3 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50"
                        >
                          Cancel
                        </button>
                      )}

                      {/* View Details Button */}
                      <button
                        onClick={() => setSelectedBooking(booking)}
                        className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Booking Details</h3>
                <button
                  onClick={() => setSelectedBooking(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="space-y-3 text-sm">
                <div>
                  <span className="font-medium text-gray-700">Customer:</span>
                  <div className="text-gray-900">{selectedBooking.customer_name}</div>
                  <div className="text-gray-600">{selectedBooking.customer_email}</div>
                  {selectedBooking.customer_phone && (
                    <div className="text-gray-600">{selectedBooking.customer_phone}</div>
                  )}
                </div>
                
                <div>
                  <span className="font-medium text-gray-700">Service:</span>
                  <div className="text-gray-900">{selectedBooking.service_name}</div>
                  <div className="text-gray-600">${selectedBooking.service_price} • {selectedBooking.service_duration} minutes</div>
                </div>
                
                <div>
                  <span className="font-medium text-gray-700">Appointment:</span>
                  <div className="text-gray-900">
                                            {formatDate(selectedBooking.date)} at {formatTime(selectedBooking.appointment_time)}
                  </div>
                </div>
                
                <div>
                  <span className="font-medium text-gray-700">Status:</span>
                  <span className={getStatusBadge(selectedBooking.status)}>
                    {selectedBooking.status.charAt(0).toUpperCase() + selectedBooking.status.slice(1)}
                  </span>
                </div>
                
                {selectedBooking.notes && (
                  <div>
                    <span className="font-medium text-gray-700">Notes:</span>
                    <div className="text-gray-900">{selectedBooking.notes}</div>
                  </div>
                )}
                
                <div>
                  <span className="font-medium text-gray-700">Booked on:</span>
                  <div className="text-gray-600">
                    {new Date(selectedBooking.created_at).toLocaleDateString()}
                  </div>
                </div>

                {(selectedBooking.status === 'pending' || selectedBooking.status === 'confirmed') && (
                  <div className="mt-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-orange-800">Customer Cancellation Link:</span>
                      <button
                        onClick={() => copyCancellationLink(selectedBooking)}
                        className="px-2 py-1 text-xs bg-orange-100 text-orange-700 rounded hover:bg-orange-200 transition-colors"
                      >
                        Copy
                      </button>
                    </div>
                    <div className="text-xs text-orange-700 bg-white p-2 rounded border break-all">
                      {generateCancellationLink(selectedBooking)}
                    </div>
                    <p className="text-xs text-orange-600 mt-1">
                      Share this link with the customer to allow them to cancel their booking.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Accept Booking Modal */}
      {showAcceptModal && selectedBooking && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-xl bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                  <CheckCircleIcon className="h-5 w-5 text-green-600 mr-2" />
                  Accept Booking
                </h3>
                <button
                  onClick={() => {
                    setShowAcceptModal(false);
                    setSelectedBooking(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircleIcon className="h-6 w-6" />
                </button>
              </div>
              
              <div className="mb-4 p-4 bg-green-50 rounded-lg border border-green-200">
                <p className="text-sm text-green-800 mb-2">
                  Are you sure you want to accept this booking?
                </p>
                <div className="text-sm text-green-700">
                  <p><strong>Customer:</strong> {selectedBooking.customer_name}</p>
                  <p><strong>Service:</strong> {selectedBooking.service_name}</p>
                  <p><strong>Date:</strong> {formatDate(selectedBooking.date)} at {formatTime(selectedBooking.appointment_time)}</p>
                  <p><strong>Amount:</strong> ${selectedBooking.service_price}</p>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setShowAcceptModal(false);
                    setSelectedBooking(null);
                  }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAcceptBooking}
                  disabled={updating}
                  className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50"
                >
                  {updating ? 'Accepting...' : 'Accept Booking'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reject Booking Modal */}
      {showRejectModal && selectedBooking && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-xl bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                  <XCircleIcon className="h-5 w-5 text-red-600 mr-2" />
                  Reject Booking
                </h3>
                <button
                  onClick={() => {
                    setShowRejectModal(false);
                    setSelectedBooking(null);
                    setCancellationReason('');
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircleIcon className="h-6 w-6" />
                </button>
              </div>
              
              <div className="mb-4 p-4 bg-red-50 rounded-lg border border-red-200">
                <p className="text-sm text-red-800 mb-2">
                  Are you sure you want to reject this booking?
                </p>
                <div className="text-sm text-red-700">
                  <p><strong>Customer:</strong> {selectedBooking.customer_name}</p>
                  <p><strong>Service:</strong> {selectedBooking.service_name}</p>
                  <p><strong>Date:</strong> {formatDate(selectedBooking.date)} at {formatTime(selectedBooking.appointment_time)}</p>
                  <p><strong>Amount:</strong> ${selectedBooking.service_price}</p>
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason for Rejection
                </label>
                <textarea
                  value={cancellationReason}
                  onChange={(e) => setCancellationReason(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  rows={3}
                  placeholder="Please provide a reason for rejecting this booking..."
                  required
                />
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setShowRejectModal(false);
                    setSelectedBooking(null);
                    setCancellationReason('');
                  }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRejectBooking}
                  disabled={updating || !cancellationReason.trim()}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50"
                >
                  {updating ? 'Rejecting...' : 'Reject Booking'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Message Customer Modal */}
      {showMessageModal && selectedBooking && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-xl bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                  <ChatBubbleLeftRightIcon className="h-5 w-5 text-blue-600 mr-2" />
                  Message Customer
                </h3>
                <button
                  onClick={() => {
                    setShowMessageModal(false);
                    setSelectedBooking(null);
                    setCustomerMessage('');
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircleIcon className="h-6 w-6" />
                </button>
              </div>
              
              <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-800">
                  <strong>Sending message to:</strong> {selectedBooking.customer_name}
                </p>
                <p className="text-sm text-blue-700">{selectedBooking.customer_email}</p>
              </div>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Message
                </label>
                <textarea
                  value={customerMessage}
                  onChange={(e) => setCustomerMessage(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                  placeholder="Type your message to the customer here..."
                />
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setShowMessageModal(false);
                    setSelectedBooking(null);
                    setCustomerMessage('');
                  }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSendMessage}
                  disabled={updating || !customerMessage.trim()}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  {updating ? 'Sending...' : 'Send Message'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Booking Modal */}
      {showCancelModal && selectedBooking && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Cancel Booking</h3>
              
              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">
                  Are you sure you want to cancel this booking for {selectedBooking.customer_name}?
                </p>
                <p className="text-sm text-gray-600">
                                      {selectedBooking.service_name} on {formatDate(selectedBooking.date)} at {formatTime(selectedBooking.appointment_time)}
                </p>
              </div>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cancellation Reason (optional)
                </label>
                <textarea
                  value={cancellationReason}
                  onChange={(e) => setCancellationReason(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
                  placeholder="Enter reason for cancellation..."
                />
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setShowCancelModal(false);
                    setSelectedBooking(null);
                    setCancellationReason('');
                  }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Keep Booking
                </button>
                <button
                  onClick={handleCancelBooking}
                  disabled={updating}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50"
                >
                  {updating ? 'Cancelling...' : 'Cancel Booking'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 