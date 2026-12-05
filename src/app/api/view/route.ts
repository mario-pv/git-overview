import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { recordProfileView } from '@/lib/server/cache';

const USERNAME_RE = /^[a-zA-Z\d](?:[a-zA-Z\d]|-(?=[a-zA-Z\d])){0,38}$/;

export async function POST(request: NextRequest) {
  let username: unknown;
  try {
    const body = (await request.json()) as { username?: unknown };
    username = body?.username;
  } catch {
    return new NextResponse(null, { status: 400 });
  }

  if (typeof username !== 'string' || !USERNAME_RE.test(username)) {
    return new NextResponse(null, { status: 400 });
  }

  const cookieStore = await cookies();

  await recordProfileView({
    username,
    cookies: {
      get: (name: string) => cookieStore.get(name)?.value,
      set: (name: string, value: string, opts) => {
        cookieStore.set(name, value, {
          path: opts?.path,
          maxAge: opts?.maxAge,
          httpOnly: opts?.httpOnly,
          sameSite: opts?.sameSite,
          secure: opts?.secure,
        });
      },
    },
  });

  return new NextResponse(null, { status: 204 });
}

