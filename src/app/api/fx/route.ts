import { NextResponse } from 'next/server';
import { logCurrencyApiError, logFallbackWarning } from '@/debug/appdebug/api/fx/routeDebug';

const DEFAULT_CODES = [
    'USD', 'MXN', 'GTQ', 'HNL', 'NIO', 'CRC', 'PAB', 'SVC',
    'CUP', 'DOP', 'ARS', 'BOB', 'BRL', 'CLP', 'COP', 'PEN',
    'PYG', 'UYU', 'VES', 'BZD', 'HTG', 'TTD'
];

interface ExchangeRateData {
    base: string;
    date: string;
    rates: Record<string, number>;
}

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const symbols = searchParams.get('symbols') ?? DEFAULT_CODES.join(',');

    try {
        let res: Response;
        let data: ExchangeRateData;

        try {
            res = await fetch(`https://api.exchangerate-api.com/v4/latest/USD`, {
                next: { revalidate: 1800 } // Cache 30 min
            });

            if (!res.ok) throw new Error('First API failed');
            data = await res.json();

        } catch {
            // Fallback a otra API gratuita
            try {
                res = await fetch(`https://open.er-api.com/v6/latest/USD`, {
                    next: { revalidate: 1800 }
                });

                if (!res.ok) throw new Error('Second API failed');
                data = await res.json();

            } catch {
                // Último fallback con datos estáticos actualizados
                logFallbackWarning();
                data = {
                    base: 'USD',
                    date: new Date().toISOString().split('T')[0],
                    rates: {
                        USD: 1,
                        MXN: 17.25,
                        GTQ: 7.75,
                        HNL: 24.65,
                        NIO: 36.75,
                        CRC: 520.50,
                        PAB: 1.00,
                        SVC: 8.75,
                        CUP: 24.00,
                        DOP: 56.75,
                        ARS: 890.50,
                        BOB: 6.91,
                        BRL: 5.15,
                        CLP: 920.75,
                        COP: 4125.30,
                        PEN: 3.72,
                        PYG: 7320.50,
                        UYU: 39.25,
                        VES: 36.45,
                        BZD: 2.02,
                        HTG: 132.50,
                        TTD: 6.78
                    }
                };
            }
        }

        // Filtrar solo las monedas solicitadas
        const requestedSymbols = symbols.split(',').map(s => s.trim().toUpperCase());
        const filteredRates: Record<string, number> = { USD: 1 };

        if (data?.rates) {
            requestedSymbols.forEach(symbol => {
                if (symbol !== 'USD' && data.rates[symbol]) {
                    filteredRates[symbol] = Number(data.rates[symbol]);
                }
            });
        }

        return NextResponse.json(
            {
                base: 'USD',
                date: data?.date || new Date().toISOString().split('T')[0],
                rates: filteredRates,
                source: data?.rates ? 'live' : 'static'
            },
            {
                headers: {
                    'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=86400',
                },
            }
        );

    } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
    logCurrencyApiError(errorMessage);

        // En caso de error total, devolver tasas estáticas básicas
        return NextResponse.json(
            {
                base: 'USD',
                date: new Date().toISOString().split('T')[0],
                rates: {
                    USD: 1,
                    MXN: 17.25,
                    GTQ: 7.75,
                    ARS: 890.50,
                    BRL: 5.15,
                    CLP: 920.75,
                    COP: 4125.30,
                    PEN: 3.72
                },
                source: 'fallback',
                error: 'Using fallback rates'
            },
            {
                status: 200, // Devolver 200 para que la app funcione
                headers: {
                    'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=86400',
                }
            }
        );
    }
}