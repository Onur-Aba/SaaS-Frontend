import { headers, cookies } from 'next/headers';
import { redirect } from "next/navigation";
import { setRequestLocale } from 'next-intl/server';
import { locales } from '@/i18n/settings';

// Az önce oluşturduğumuz iki farklı dünyayı içeri aktarıyoruz
import { UserDashboard } from './user-dashboard';
import { CompanyDashboard } from './company-dashboard';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function DashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  
  // 1. Çerezlerden Token Kontrolü
  const cookieStore = await cookies();
  const token = cookieStore.get("accessToken")?.value;
  if (!token) redirect(`/${locale}/login`);

  // 2. KRİTİK NOKTA: Gelen İsteğin Domainini (Host) Okuyoruz!
  const headersList = await headers();
  const hostHeader = headersList.get('host') || ''; 
  const hostname = hostHeader.split(':')[0]; // Portu atıyoruz, sadece 'felfeci.localhost' kalıyor

  const isSubdomain = hostname !== 'localhost' && hostname.endsWith('.localhost');

  if (isSubdomain) {
    const tenantSlug = hostname.split('.')[0];
    return <CompanyDashboard locale={locale} token={token} tenantSlug={tenantSlug} />;
  }

  // EĞER SUBDOMAIN DEĞİLSE (Ana Domain): MEVCUT KULLANICI PORTALINI ÇİZ!
  return <UserDashboard locale={locale} token={token} />;
}