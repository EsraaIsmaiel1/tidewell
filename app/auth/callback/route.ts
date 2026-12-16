import type { EmailOtpType } from '@supabase/supabase-js';
import { NextResponse, type NextRequest } from 'next/server';

import { createSessionClient } from '@/lib/supabase';

// Supabase email links (password recovery) land here; trade the link for a session cookie.
// Two link shapes: ?code= (default email template, PKCE: same browser only) and
// ?token_hash=&type= (a template using {{ .TokenHash }}: works in any browser).
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type') as EmailOtpType | null;
  const next = searchParams.get('next') ?? '/';
  // Only same-site paths, so the link can't be turned into an open redirect ("//evil.com" is another host).
  const safeNext = next.startsWith('/') && !next.startsWith('//') ? next : '/';

  if (code || (tokenHash && type)) {
    const supabase = await createSessionClient();
    const { error } = code
      ? await supabase.auth.exchangeCodeForSession(code)
      : await supabase.auth.verifyOtp({ token_hash: tokenHash!, type: type! });
    if (!error) return NextResponse.redirect(`${origin}${safeNext}`);
    console.error('Could not verify auth link', error);
  }

  // Missing, used or expired link (or a ?code= link opened in a different browser than the one that asked).
  return NextResponse.redirect(`${origin}/forgot-password?error=expired`);
}
