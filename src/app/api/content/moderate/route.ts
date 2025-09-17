import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { contentFilter } from '@/lib/services/contentFilter';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, content, context, businessId, serviceId, userId } = body;

    if (!action || !content) {
      return NextResponse.json(
        { error: 'Action and content are required' },
        { status: 400 }
      );
    }

    // Validate the content first
    const filterResult = contentFilter.filterContent(content, context);

    if (action === 'approve') {
      // Log the approval for audit purposes
      const { error: logError } = await supabase
        .from('content_moderation_logs')
        .insert({
          content,
          context,
          action: 'approved',
          business_id: businessId,
          service_id: serviceId,
          user_id: userId,
          filter_result: filterResult,
          created_at: new Date().toISOString()
        });

      if (logError) {
        console.error('Error logging approval:', logError);
      }

      return NextResponse.json({
        success: true,
        message: 'Content approved',
        result: filterResult
      });

    } else if (action === 'reject') {
      // Log the rejection
      const { error: logError } = await supabase
        .from('content_moderation_logs')
        .insert({
          content,
          context,
          action: 'rejected',
          business_id: businessId,
          service_id: serviceId,
          user_id: userId,
          filter_result: filterResult,
          created_at: new Date().toISOString()
        });

      if (logError) {
        console.error('Error logging rejection:', logError);
      }

      return NextResponse.json({
        success: true,
        message: 'Content rejected',
        result: filterResult
      });

    } else if (action === 'flag') {
      // Create a moderation queue entry
      const { error: queueError } = await supabase
        .from('content_moderation_queue')
        .insert({
          content,
          context,
          business_id: businessId,
          service_id: serviceId,
          user_id: userId,
          filter_result: filterResult,
          status: 'pending',
          created_at: new Date().toISOString()
        });

      if (queueError) {
        console.error('Error adding to moderation queue:', queueError);
        return NextResponse.json(
          { error: 'Failed to flag content for moderation' },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        message: 'Content flagged for moderation',
        result: filterResult
      });

    } else {
      return NextResponse.json(
        { error: 'Invalid action. Must be approve, reject, or flag' },
        { status: 400 }
      );
    }

  } catch (error) {
    console.error('Content moderation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || 'pending';
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    // Get moderation queue items
    const { data: queueItems, error: queueError } = await supabase
      .from('content_moderation_queue')
      .select(`
        *,
        businesses!inner(name, slug),
        services(name)
      `)
      .eq('status', status)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (queueError) {
      console.error('Error fetching moderation queue:', queueError);
      return NextResponse.json(
        { error: 'Failed to fetch moderation queue' },
        { status: 500 }
      );
    }

    // Get moderation logs for audit trail
    const { data: logs, error: logsError } = await supabase
      .from('content_moderation_logs')
      .select(`
        *,
        businesses!inner(name, slug),
        services(name)
      `)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (logsError) {
      console.error('Error fetching moderation logs:', logsError);
    }

    return NextResponse.json({
      success: true,
      queue: queueItems || [],
      logs: logs || []
    });

  } catch (error) {
    console.error('Content moderation fetch error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}