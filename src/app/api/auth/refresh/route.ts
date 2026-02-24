import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';

// KRİTİK NOKTA: Burada "export default" YOK. Sadece "export async function GET" var.
export async function GET(request: Request) {
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get('refreshToken')?.value;
    
    const { searchParams } = new URL(request.url);
    const redirectUrl = searchParams.get('redirect') || '/tr/dashboard';

    if (!refreshToken) {
        return NextResponse.redirect(new URL('/tr/login', request.url));
    }

    try {
        // Tarayıcıdan gelen gerçek bilgileri alıyoruz
        const userAgent = request.headers.get('user-agent') || 'Bilinmeyen Cihaz';
        const forwardedFor = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'Bilinmeyen IP';

        const res = await fetch("http://127.0.0.1:3000/api/v1/auth/refresh", {
            method: "POST",
            headers: { 
                "Content-Type": "application/json",
                // Gerçek bilgileri Backend'e (NestJS) iletiyoruz!
                "User-Agent": userAgent,
                "X-Forwarded-For": forwardedFor 
            },
            body: JSON.stringify({ refreshToken })
        });

        if (!res.ok) throw new Error("Backend refresh token'ı reddetti");

        const data = await res.json();

        // URL'e Next.js'i uyandırmak için bir sinyal ekliyoruz
        const targetUrl = new URL(redirectUrl, request.url);
        targetUrl.searchParams.set('refreshed', 'true');
        
        const response = NextResponse.redirect(targetUrl);
        
        // --- AKILLI ÇEREZ (COOKIE) DOMAIN BELİRLEYİCİ ---
        const host = request.headers.get('host') || '';
        const isLocalhost = host.includes('localhost');
        // Localhost ise undefined verip Next.js'in karışmamasını sağlıyoruz
        const rootDomain = isLocalhost ? undefined : `.${host.split(':')[0].split('.').slice(-2).join('.')}`;
        
        // Yeni Token'ları çerezlere (cookies) yazıyoruz
        response.cookies.set('accessToken', data.accessToken, { 
            path: '/', 
            domain: rootDomain, 
            maxAge: 15 * 60, 
            sameSite: 'lax' 
        });
        response.cookies.set('refreshToken', data.refreshToken, { 
            path: '/', 
            domain: rootDomain, 
            maxAge: 7 * 24 * 60 * 60, 
            sameSite: 'lax' 
        });

        // Tüm layout ve sayfa önbelleğini zorla yeniletir!
        revalidatePath('/', 'layout');

        return response;
        
    } catch (error) {
        console.error("TOKEN YENİLEME BAŞARISIZ:", error);
        
        const response = NextResponse.redirect(new URL('/tr/login', request.url));
        response.cookies.delete('accessToken');
        response.cookies.delete('refreshToken');
        return response;
    }
}