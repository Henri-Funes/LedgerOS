import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import type { JwtPayload } from 'jsonwebtoken';
import type { User } from '@/types/auth';
import { logTokenDecodeError } from '@/debug/appdebug/api/auth/status/routeDebug';

export const runtime = 'nodejs';

export async function GET() {
  const store = await cookies();
  const accessToken = store.get('ACCESS_TOKEN')?.value;
  
  // Si no hay token, no está autenticado
  if (!accessToken) {
    return NextResponse.json({ 
      authenticated: false,
      user: null
    });
  }

  try {
    // Decodificar el JWT (sin verificar firma porque es de Findex)
    const decoded = jwt.decode(accessToken);

    if (!decoded || typeof decoded !== 'object') {
      return NextResponse.json({ 
        authenticated: false,
        user: null
      });
    }

    const payload = decoded as JwtPayload;

    const getStringField = (keys: string[]): string => {
      for (const key of keys) {
        const value = payload[key];
        if (typeof value === 'string' && value.trim()) {
          return value;
        }
      }
      return '';
    };

    const getNumberField = (keys: string[], fallback = 0): number => {
      for (const key of keys) {
        const value = payload[key];
        if (typeof value === 'number') {
          return value;
        }
        if (typeof value === 'string') {
          const parsed = Number(value);
          if (Number.isFinite(parsed)) {
            return parsed;
          }
        }
      }
      return fallback;
    };

    const getBooleanField = (keys: string[], fallback = true): boolean => {
      for (const key of keys) {
        const value = payload[key];
        if (typeof value === 'boolean') {
          return value;
        }
        if (typeof value === 'string') {
          if (value.toLowerCase() === 'true') {
            return true;
          }
          if (value.toLowerCase() === 'false') {
            return false;
          }
        }
        if (typeof value === 'number') {
          if (value === 1) {
            return true;
          }
          if (value === 0) {
            return false;
          }
        }
      }
      return fallback;
    };

    // Extraer datos del usuario del token
    const user: User = {
      id: getStringField(['id', 'user_id']),
      username: getStringField(['username', 'user']),
      full_name: getStringField(['full_name', 'name']),
      email: getStringField(['email']),
      is_active: getBooleanField(['is_active']),
      userPortfolio_id: getNumberField(['userPortfolio_id']),
      userPortfolio_name: getStringField(['userPortfolio_name']),
      business_id: getNumberField(['business_id'], 3),
    };

    return NextResponse.json({ 
      authenticated: true,
      user
    });
  } catch (error) {
    logTokenDecodeError(error);
    return NextResponse.json({ 
      authenticated: false,
      user: null
    });
  }
}
