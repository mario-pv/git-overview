import { redirect } from 'next/navigation';

export default async function ExploreTrendingRedirect({
  searchParams,
}: {
  searchParams: Promise<{ since?: string; language?: string }>;
}) {
  const { since, language } = await searchParams;
  const query = new URLSearchParams();
  if (since) query.set('since', since);
  if (language) query.set('language', language);
  const qStr = query.toString();
  redirect(`/trending${qStr ? `?${qStr}` : ''}`);
}
