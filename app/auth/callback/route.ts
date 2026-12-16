import { NextResponse, type NextRequest } from 'next/server';

import { createSessionClient } from '@/lib/supabase';

// Supabase email links (password recovery) land here with a one-time code; trade it for a session cookie.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/';
  // Only same-site paths, so the link can't be turned into an open redirect ("//evil.com" is another host).
  const safeNext = next.startsWith('/') && !next.startsWith('//') ? next : '/';

  if (code) {
    const supabase = await createSessionClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${safeNext}`);
    console.error('Could not exchange auth code', error);
  }

  // Missing, used or expired code (or opened in a different browser than the one that asked).
  return NextResponse.redirect(`${origin}/forgot-password?error=expired`);
}
