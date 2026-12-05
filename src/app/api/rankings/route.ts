import { NextRequest, NextResponse } from 'next/server';
import { fetchTopRepositories, fetchTopUsers } from '@/lib/server/rankings';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type') || 'repos';
  const limit = Math.min(parseInt(searchParams.get('limit') || '10', 10), 25);
  const language = searchParams.get('language') || '';
  const repoType = searchParams.get('repoType') || 'original';
  const excludeForks = repoType === 'original';

  if (type === 'repos') {
    const result = await fetchTopRepositories(language || undefined, limit, excludeForks);
    return NextResponse.json(result);
  } else if (type === 'users') {
    const result = await fetchTopUsers('followers', limit, excludeForks);
    return NextResponse.json(result);
  }

  return NextResponse.json({ success: false, data: [], error: 'Invalid type' }, { status: 400 });
}

