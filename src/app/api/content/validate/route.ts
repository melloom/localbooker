import { NextRequest, NextResponse } from 'next/server';
import { contentFilter, FilterResult } from '@/lib/services/contentFilter';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { content, context, strictMode } = body;

    if (!content || typeof content !== 'string') {
      return NextResponse.json(
        { error: 'Content is required and must be a string' },
        { status: 400 }
      );
    }

    // Update filter config if strictMode is provided
    if (typeof strictMode === 'boolean') {
      contentFilter.updateConfig({ strictMode });
    }

    // Validate content
    const result: FilterResult = contentFilter.filterContent(content, context);

    return NextResponse.json({
      success: true,
      result
    });

  } catch (error) {
    console.error('Content validation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const content = searchParams.get('content');
    const context = searchParams.get('context') as 'business_name' | 'service_name' | 'customer_name' | 'general' || 'general';
    const strictMode = searchParams.get('strictMode') === 'true';

    if (!content) {
      return NextResponse.json(
        { error: 'Content parameter is required' },
        { status: 400 }
      );
    }

    // Update filter config if strictMode is provided
    if (strictMode !== undefined) {
      contentFilter.updateConfig({ strictMode });
    }

    // Validate content
    const result: FilterResult = contentFilter.filterContent(content, context);

    return NextResponse.json({
      success: true,
      result
    });

  } catch (error) {
    console.error('Content validation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}