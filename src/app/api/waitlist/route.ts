import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// GET /api/waitlist - Get waitlist for a business
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const businessId = searchParams.get('businessId');
    
    if (!businessId) {
      return NextResponse.json({ error: 'Business ID is required' }, { status: 400 });
    }

    // Get waitlist entries for the business
    const { data: waitlist, error } = await supabase
      .from('waitlist')
      .select('*')
      .eq('business_id', businessId)
      .eq('status', 'waiting')
      .order('position', { ascending: true });

    if (error) {
      console.error('Error fetching waitlist:', error);
      return NextResponse.json({ error: 'Failed to fetch waitlist' }, { status: 500 });
    }

    return NextResponse.json({ waitlist });
  } catch (error) {
    console.error('Error in waitlist GET:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/waitlist - Add customer to waitlist
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      businessId,
      serviceId,
      serviceName,
      customerName,
      customerEmail,
      customerPhone,
      preferredDate,
      preferredTime,
      notes
    } = body;

    // Validate required fields
    if (!businessId || !serviceName || !customerName || !customerEmail) {
      return NextResponse.json({ 
        error: 'Business ID, service name, customer name, and email are required' 
      }, { status: 400 });
    }

    // Check if waitlist is enabled for this business
    const { data: business, error: businessError } = await supabase
      .from('businesses')
      .select('settings')
      .eq('id', businessId)
      .single();

    if (businessError || !business) {
      return NextResponse.json({ error: 'Business not found' }, { status: 404 });
    }

    const waitlistEnabled = business.settings?.booking_settings?.waitlist_enabled;
    if (!waitlistEnabled) {
      return NextResponse.json({ error: 'Waitlist is not enabled for this business' }, { status: 400 });
    }

    // Check if customer is already on waitlist for this service
    const { data: existingEntry } = await supabase
      .from('waitlist')
      .select('id')
      .eq('business_id', businessId)
      .eq('customer_email', customerEmail)
      .eq('service_name', serviceName)
      .eq('status', 'waiting')
      .single();

    if (existingEntry) {
      return NextResponse.json({ error: 'You are already on the waitlist for this service' }, { status: 400 });
    }

    // Check waitlist size limit
    const maxWaitlistSize = business.settings?.booking_settings?.max_waitlist_size || 50;
    const { count: currentWaitlistCount } = await supabase
      .from('waitlist')
      .select('*', { count: 'exact', head: true })
      .eq('business_id', businessId)
      .eq('status', 'waiting');

    if (currentWaitlistCount && currentWaitlistCount >= maxWaitlistSize) {
      return NextResponse.json({ 
        error: `Waitlist is full (maximum ${maxWaitlistSize} customers)` 
      }, { status: 400 });
    }

    // Get next position in waitlist
    const { data: positionData, error: positionError } = await supabase
      .rpc('get_next_waitlist_position', { business_uuid: businessId });

    if (positionError) {
      console.error('Error getting waitlist position:', positionError);
      return NextResponse.json({ error: 'Failed to get waitlist position' }, { status: 500 });
    }

    // Create waitlist entry
    const { data: waitlistEntry, error: insertError } = await supabase
      .from('waitlist')
      .insert({
        business_id: businessId,
        service_id: serviceId,
        service_name: serviceName,
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone,
        preferred_date: preferredDate,
        preferred_time: preferredTime,
        notes: notes,
        position: positionData || 1,
        status: 'waiting',
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days from now
      })
      .select()
      .single();

    if (insertError) {
      console.error('Error creating waitlist entry:', insertError);
      return NextResponse.json({ error: 'Failed to add to waitlist' }, { status: 500 });
    }

    return NextResponse.json({ 
      message: 'Successfully added to waitlist',
      waitlistEntry,
      position: waitlistEntry.position
    });
  } catch (error) {
    console.error('Error in waitlist POST:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PUT /api/waitlist - Update waitlist entry (for business owners)
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { waitlistId, action, reason } = body;

    if (!waitlistId || !action) {
      return NextResponse.json({ error: 'Waitlist ID and action are required' }, { status: 400 });
    }

    let updateData: any = {
      updated_at: new Date().toISOString()
    };

    switch (action) {
      case 'notify':
        updateData.status = 'notified';
        updateData.notified_at = new Date().toISOString();
        break;
      case 'convert':
        updateData.status = 'converted';
        break;
      case 'cancel':
        updateData.status = 'cancelled';
        if (reason) {
          updateData.notes = `Cancelled: ${reason}`;
        }
        break;
      case 'expire':
        updateData.status = 'expired';
        break;
      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    const { data: updatedEntry, error } = await supabase
      .from('waitlist')
      .update(updateData)
      .eq('id', waitlistId)
      .select()
      .single();

    if (error) {
      console.error('Error updating waitlist entry:', error);
      return NextResponse.json({ error: 'Failed to update waitlist entry' }, { status: 500 });
    }

    return NextResponse.json({ 
      message: 'Waitlist entry updated successfully',
      waitlistEntry: updatedEntry
    });
  } catch (error) {
    console.error('Error in waitlist PUT:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE /api/waitlist - Remove customer from waitlist
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const waitlistId = searchParams.get('id');
    
    if (!waitlistId) {
      return NextResponse.json({ error: 'Waitlist ID is required' }, { status: 400 });
    }

    const { error } = await supabase
      .from('waitlist')
      .update({ 
        status: 'cancelled',
        updated_at: new Date().toISOString()
      })
      .eq('id', waitlistId);

    if (error) {
      console.error('Error removing from waitlist:', error);
      return NextResponse.json({ error: 'Failed to remove from waitlist' }, { status: 500 });
    }

    return NextResponse.json({ message: 'Successfully removed from waitlist' });
  } catch (error) {
    console.error('Error in waitlist DELETE:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}