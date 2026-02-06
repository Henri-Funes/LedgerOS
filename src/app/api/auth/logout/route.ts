import { NextResponse } from 'next/server';
import { COOKIE_SECURE, COOKIE_SAME_SITE } from '@/config';
export const runtime = 'nodejs';

export async function POST() {
  const res = NextResponse.json({ ok: true });
  
  // Limpiar ambas cookies
  res.cookies.set('ACCESS_TOKEN', '', { 
    httpOnly: true, 
    secure: COOKIE_SECURE, 
    sameSite: COOKIE_SAME_SITE, 
    path: '/', 
    maxAge: 0 
  });
  
  res.cookies.set('REFRESH_TOKEN', '', { 
    httpOnly: true, 
    secure: COOKIE_SECURE, 
    sameSite: COOKIE_SAME_SITE, 
    path: '/', 
    maxAge: 0 
  });
  
  return res;
}