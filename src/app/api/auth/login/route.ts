import { loginDebug } from '@/debug/appdebug/api/auth/login/routeDebug';
import { NextResponse } from 'next/server';
import { 
  FINDEX_API_URL, 
  BUSINESS_ID,
  JWT_ACCESS_TOKEN_EXPIRY,
  JWT_REFRESH_TOKEN_EXPIRY,
  COOKIE_SECURE,
  COOKIE_SAME_SITE
} from '@/config';

type LoginRequest = { username: string; password: string };

export const runtime = 'nodejs';

export async function POST(req: Request) {
  loginDebug.log('🔵 [LOGIN API] Inicio de petición');
  
  try {
    const body = await req.json();
    const { username, password } = body as LoginRequest;
    
  loginDebug.log('📝 [LOGIN API] Credenciales recibidas:', { 
      username, 
      passwordLength: password?.length 
    });

    // Validación de campos
    if (!username || !password) {
  loginDebug.log('❌ [LOGIN API] Validación falló: campos vacíos');
      return NextResponse.json(
        { success: false, message: 'Usuario y contraseña son requeridos.' },
        { status: 400 }
      );
    }

    // URL directa al backend de Findex (sin Supabase)
    const authUrl = `${FINDEX_API_URL}/api/login`;
    
  loginDebug.log('🌐 [LOGIN API] URL de Findex:', authUrl);
    
    const requestBody = { 
      username, 
      password,
      business_id: BUSINESS_ID
    };
    
  loginDebug.log('📤 [LOGIN API] Enviando a Findex Backend:', { 
      username, 
      business_id: BUSINESS_ID,
      passwordPresent: !!password 
    });
    
    // Hacer petición directa al backend de Findex
    const response = await fetch(authUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
      cache: 'no-store',
    });

  loginDebug.log('📥 [LOGIN API] Respuesta de Findex - Status:', response.status);
  loginDebug.log('📥 [LOGIN API] Respuesta de Findex - OK:', response.ok);

    // Manejo de errores HTTP
    if (!response.ok) {
      // Error 401: Credenciales inválidas
      if (response.status === 401) {
        const errorData = await response.json().catch(() => ({}));
  loginDebug.log('❌ [LOGIN API] Error 401 - Credenciales inválidas:', errorData);
        return NextResponse.json(
          { 
            success: false, 
            message: errorData.message || 'Las credenciales proporcionadas no son válidas.' 
          },
          { status: 401 }
        );
      }

      // Cualquier otro error del servidor
      const errorText = await response.text().catch(() => 'No response text');
  loginDebug.log('❌ [LOGIN API] Error del servidor:', {
        status: response.status,
        statusText: response.statusText,
        body: errorText
      });
      
      return NextResponse.json(
        { success: false, message: `El servidor está ocupado. Error ${response.status}` },
        { status: 503 }
      );
    }

    // Parsear respuesta exitosa
    const data = await response.json();
    
  loginDebug.log('✅ [LOGIN API] Datos recibidos de Findex:', {
      hasUser: !!data.user,
      hasAccessToken: !!data.accessToken,
      hasRefreshToken: !!data.refreshToken,
      userId: data.user?._id,
      firstName: data.user?.firstName,
      lastName: data.user?.lastName
    });

    // Validar que la respuesta tenga el formato esperado
    if (!data.accessToken || !data.user) {
  loginDebug.log('❌ [LOGIN API] Respuesta inválida del servidor:', data);
      return NextResponse.json(
        { success: false, message: 'Respuesta inválida del servidor.' },
        { status: 500 }
      );
    }

    // Mapear el usuario de Findex al formato esperado por el frontend
    const mappedUser = {
      id: data.user._id?.toString() || '',
      username: data.user.username || data.user.firstName || '',
      full_name: `${data.user.firstName || ''} ${data.user.lastName || ''}`.trim(),
      email: data.user.email || '',
      is_active: true,
      userPortfolio_id: data.user.userPortfolio_id || 0,
      userPortfolio_name: data.user.userPortfolio_name || '',
      business_id: BUSINESS_ID,
    };

  loginDebug.log('🔄 [LOGIN API] Usuario mapeado:', mappedUser);

    // Crear respuesta con datos del usuario
    const res = NextResponse.json({
      success: true,
      user: mappedUser,
      message: 'Autenticación exitosa'
    });

  loginDebug.log('🍪 [LOGIN API] Guardando cookies...');

    // Guardar accessToken en cookie httpOnly (segura)
    res.cookies.set('ACCESS_TOKEN', data.accessToken, {
      httpOnly: true,
      secure: COOKIE_SECURE,
      sameSite: COOKIE_SAME_SITE,
      path: '/',
      maxAge: JWT_ACCESS_TOKEN_EXPIRY,
    });

    // Opcionalmente guardar refreshToken
    if (data.refreshToken) {
      res.cookies.set('REFRESH_TOKEN', data.refreshToken, {
        httpOnly: true,
        secure: COOKIE_SECURE,
        sameSite: COOKIE_SAME_SITE,
        path: '/',
        maxAge: JWT_REFRESH_TOKEN_EXPIRY,
      });
    }

  loginDebug.log('✅ [LOGIN API] Login exitoso - Usuario:', mappedUser.username);
    return res;

  } catch (error) {
  loginDebug.error('💥 [LOGIN API] Error catastrófico:', error);
  loginDebug.error('💥 [LOGIN API] Stack trace:', error instanceof Error ? error.stack : 'No stack');
    
    // Detectar si es un error de red/conexión
    const isNetworkError = error instanceof Error && (
      error.message.includes('fetch') || 
      error.message.includes('network') ||
      error.message.includes('ECONNREFUSED') ||
      error.message.includes('ENOTFOUND')
    );
    
    const errorMessage = isNetworkError 
      ? 'No se pudo conectar al servidor. Verifica tu conexión a internet.' 
      : 'Error interno del servidor.';
    
    return NextResponse.json(
      { success: false, message: errorMessage },
      { status: 500 }
    );
  }
}