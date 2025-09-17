import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

export async function POST(request: NextRequest) {
  try {
    const event = await request.json();

    if (!event.businessId || !event.ownerId || !event.eventType) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get the business for this user
    const { data: businessData, error: businessError } = await supabase
      .from('businesses')
      .select('id, name')
      .eq('owner_id', event.ownerId)
      .eq('id', event.businessId)
      .single();

    if (businessError || !businessData) {
      return NextResponse.json(
        { success: false, error: 'Business not found' },
        { status: 404 }
      );
    }

    // Insert the login event
    const { data: loginEvent, error: insertError } = await supabase
      .from('login_events')
      .insert({
        business_id: event.businessId,
        owner_id: event.ownerId,
        event_type: event.eventType,
        device_fingerprint: event.deviceFingerprint,
        device_info: event.deviceInfo || {},
        ip_address: event.ipAddress,
        user_agent: event.userAgent,
        location_info: event.locationInfo || {},
        success: event.success,
        failure_reason: event.failureReason,
        metadata: event.metadata || {}
      })
      .select()
      .single();

    if (insertError) {
      console.error('Login event insert error:', insertError);
      return NextResponse.json(
        { success: false, error: 'Failed to log login event' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Login event logged successfully',
      eventId: loginEvent.id
    });

  } catch (error) {
    console.error('Login event error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const businessId = searchParams.get('businessId');
    const ownerId = searchParams.get('ownerId');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    if (!businessId || !ownerId) {
      return NextResponse.json(
        { success: false, error: 'Business ID and Owner ID are required' },
        { status: 400 }
      );
    }

    // Get login events for this business/user
    const { data: events, error: fetchError } = await supabase
      .from('login_events')
      .select('*')
      .eq('business_id', businessId)
      .eq('owner_id', ownerId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (fetchError) {
      console.error('Login events fetch error:', fetchError);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch login events' },
        { status: 500 }
      );
    }

    // Get total count for pagination
    const { count, error: countError } = await supabase
      .from('login_events')
      .select('*', { count: 'exact', head: true })
      .eq('business_id', businessId)
      .eq('owner_id', ownerId);

    if (countError) {
      console.error('Login events count error:', countError);
    }

    // Format events for response
    const formattedEvents = events?.map(event => ({
      id: event.id,
      eventType: event.event_type,
      deviceInfo: event.device_info,
      ipAddress: event.ip_address,
      userAgent: event.user_agent,
      locationInfo: event.location_info,
      success: event.success,
      failureReason: event.failure_reason,
      metadata: event.metadata,
      createdAt: event.created_at
    })) || [];

    return NextResponse.json({
      success: true,
      events: formattedEvents,
      pagination: {
        total: count || 0,
        limit,
        offset,
        hasMore: (offset + limit) < (count || 0)
      }
    });

  } catch (error) {
    console.error('Login events fetch error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
} 