import { locales } from "@/i18n/settings";
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { ThemeProvider } from "@/providers/theme-provider";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { cookies } from "next/headers"; // Çerezleri okumak için eklendi
import "@/app/globals.css";
import { AuthSync } from "@/components/layout/auth-sync";
import { NavigationLoader } from "@/components/layout/navigation-loader"; // 1. Dosyayı import et

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function RootLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>; 
}) {
  const { locale } = await params;
  
  if (!locales.includes(locale as any)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();
  
  // --- GERÇEK KULLANICI BİLGİSİNİ COOKIE'DEN OKUMA ---
  const cookieStore = await cookies();
  const token = cookieStore.get("accessToken")?.value;
  
  let userEmail = null;

  if (token) {
    try {
      // Backend'in ürettiği JWT'nin ortasındaki (Payload) kısmını Base64'ten çözüyoruz
      const payloadBase64 = token.split('.')[1];
      const decodedJson = Buffer.from(payloadBase64, 'base64').toString('utf-8');
      const payload = JSON.parse(decodedJson);
      
      // Backend'deki "email: user.email" alanını çekiyoruz
      userEmail = payload.email; 
    } catch (error) {
      console.error("Token çözülemedi veya geçersiz.");
      userEmail = null; // Hata varsa çıkış yapmış gibi davran
    }
  }
  // ---------------------------------------------------

  return (
    <html lang={locale} suppressHydrationWarning>
      <body>
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
            <div className="relative flex min-h-screen flex-col">
              {/* 2. KRİTİK EKLENTİ: Global Navigation Loader (En üste koyuyoruz) */}
              <NavigationLoader />

              {/* Artık tamamen dinamik ve gerçeği yansıtıyor */}
              <Header userEmail={userEmail} />
              
              {/* YENİ: Otomatik Cache Temizleyici */}
              <AuthSync />
              
              <main className="flex-1">{children}</main>
              <Footer />
            </div>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}