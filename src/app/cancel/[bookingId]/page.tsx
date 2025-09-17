'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'next/navigation';

interface BookingData {
  id: string;
  customer_name: string;
  service: string;
  date: string;
  appointment_time: string;
  status: string;
  amount?: number;
  notes?: string;
}

interface BusinessData {
  name: string;
  slug: string;
}

interface CancellationPolicy {
  allowed: boolean;
  noticeRequired: number;
  hoursUntilBooking: number;
  canCancel: boolean;
}

export default function CustomerCancellationPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const bookingId = params.bookingId as string;
  const email = searchParams.get('email');

  const [booking, setBooking] = useState<BookingData | null>(null);
  const [business, setBusiness] = useState<BusinessData | null>(null);
  const [cancellationPolicy, setCancellationPolicy] = useState<CancellationPolicy | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const [cancellationReason, setCancellationReason] = useState('');

  useEffect(() => {
    if (bookingId && email) {
      fetchBookingDetails();
    } else {
      setError('Missing booking ID or email address');
      setLoading(false);
    }
  }, [bookingId, email]);

  const fetchBookingDetails = async () => {
    try {
      const response = await fetch(`/api/bookings/cancel?bookingId=${bookingId}&email=${encodeURIComponent(email!)}`);
      const data = await response.json();

      if (!data.success) {
        setError(data.error || 'Failed to load booking details');
        return;
      }

      setBooking(data.booking);
      setBusiness(data.business);
      setCancellationPolicy(data.cancellationPolicy);
    } catch (err) {
      setError('Failed to load booking details');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async () => {
    if (!cancellationReason.trim()) {
      alert('Please provide a reason for cancellation');
      return;
    }

    setCancelling(true);
    try {
      const response = await fetch('/api/bookings/cancel', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          bookingId,
          customerEmail: email,
          reason: cancellationReason
        }),
      });

      const data = await response.json();

      if (!data.success) {
        alert(data.error || 'Failed to cancel booking');
        return;
      }

      setCancelled(true);
      // Update booking status
      setBooking(prev => prev ? { ...prev, status: 'cancelled' } : null);
    } catch (err) {
      alert('Failed to cancel booking');
    } finally {
      setCancelling(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (timeString: string) => {
    const [hours, minutes] = timeString.split(':');
    const date = new Date();
    date.setHours(parseInt(hours), parseInt(minutes));
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading booking details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md mx-auto text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h1 className="text-xl font-semibold text-gray-900 mb-2">Error</h1>
          <p className="text-gray-600 mb-4">{error}</p>
          <p className="text-sm text-gray-500">
            Please check the cancellation link or contact {business?.name || 'the business'} directly.
          </p>
        </div>
      </div>
    );
  }

  if (cancelled) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md mx-auto text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-xl font-semibold text-gray-900 mb-2">Booking Cancelled</h1>
          <p className="text-gray-600 mb-4">
            Your appointment has been successfully cancelled.
          </p>
          {booking && (
            <div className="bg-white p-4 rounded-lg border border-gray-200 mb-4 text-left">
              <h3 className="font-medium text-gray-900 mb-2">Cancelled Appointment</h3>
              <p className="text-sm text-gray-600">
                <strong>Service:</strong> {booking.service}
              </p>
              <p className="text-sm text-gray-600">
                <strong>Date:</strong> {formatDate(booking.date)}
              </p>
              <p className="text-sm text-gray-600">
                <strong>Time:</strong> {formatTime(booking.appointment_time)}
              </p>
            </div>
          )}
          <p className="text-sm text-gray-500">
            You should receive a confirmation email shortly. If you have any questions, please contact {business?.name}.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Cancel Appointment</h1>
            <p className="text-gray-600">
              Cancel your appointment with {business?.name}
            </p>
          </div>

          {booking && (
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h3 className="font-medium text-gray-900 mb-3">Appointment Details</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Service:</span>
                  <span className="font-medium">{booking.service}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Date:</span>
                  <span className="font-medium">{formatDate(booking.date)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Time:</span>
                  <span className="font-medium">{formatTime(booking.appointment_time)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Customer:</span>
                  <span className="font-medium">{booking.customer_name}</span>
                </div>
                {booking.amount && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Amount:</span>
                    <span className="font-medium">${booking.amount}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {cancellationPolicy && !cancellationPolicy.canCancel && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <div className="flex items-center mb-2">
                <svg className="w-5 h-5 text-red-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                <h3 className="font-medium text-red-800">Cannot Cancel</h3>
              </div>
              {!cancellationPolicy.allowed ? (
                <p className="text-red-700 text-sm">
                  Customer cancellations are not allowed for this business.
                </p>
              ) : cancellationPolicy.hoursUntilBooking < cancellationPolicy.noticeRequired ? (
                <p className="text-red-700 text-sm">
                  Cancellation must be made at least {cancellationPolicy.noticeRequired} hours before the appointment. 
                  Only {cancellationPolicy.hoursUntilBooking} hours remain.
                </p>
              ) : (
                <p className="text-red-700 text-sm">
                  This appointment cannot be cancelled at this time.
                </p>
              )}
            </div>
          )}

          {cancellationPolicy && cancellationPolicy.canCancel && (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center mb-2">
                  <svg className="w-5 h-5 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <h3 className="font-medium text-blue-800">Cancellation Policy</h3>
                </div>
                <p className="text-blue-700 text-sm">
                  You can cancel this appointment. Please provide a reason for the cancellation.
                </p>
              </div>

              <div>
                <label htmlFor="reason" className="block text-sm font-medium text-gray-700 mb-2">
                  Reason for Cancellation
                </label>
                <textarea
                  id="reason"
                  value={cancellationReason}
                  onChange={(e) => setCancellationReason(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  rows={3}
                  placeholder="Please let us know why you need to cancel..."
                  required
                />
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={handleCancelBooking}
                  disabled={cancelling || !cancellationReason.trim()}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {cancelling ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Cancelling...
                    </>
                  ) : (
                    'Cancel Appointment'
                  )}
                </button>
                <button
                  onClick={() => window.close()}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                >
                  Keep Appointment
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}