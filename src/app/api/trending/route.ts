import { NextRequest, NextResponse } from 'next/server';
import { fetchTrending } from '@/lib/server/trending';
import { normalizeTrendingWindow, normalizeTrendingLanguage } from '@/lib/types/trending';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const since = normalizeTrendingWindow(searchParams.get('since'));
  const language = normalizeTrendingLanguage(searchParams.get('language'));

  const result = await fetchTrending({
    since,
    language: language || undefined,
  });

  return NextResponse.json(result);
}

