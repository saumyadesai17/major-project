import { NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8000';

export async function GET() {
  try {
    const response = await fetch(`${BACKEND_URL}/health`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();
    
    return NextResponse.json({
      frontend: 'healthy',
      backend: response.ok ? data : { status: 'unreachable' },
    });
  } catch (error) {
    console.error('Health check error:', error);
    return NextResponse.json({
      frontend: 'healthy',
      backend: { status: 'unreachable', error: 'Failed to connect to backend' },
    });
  }
}
