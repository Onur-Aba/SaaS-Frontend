import { getTranslations } from 'next-intl/server';
import { redirect } from "next/navigation";
import Link from 'next/link';
import { headers } from 'next/headers'; // YENİ: Host adresini okumak için
import { Plus, Monitor, Smartphone, Lock, Building2, CheckCircle2, Globe, AlertCircle, ArrowRight } from 'lucide-react'; // ArrowRight eklendi
import { LogoutAllButton } from "@/components/layout/logout-all-button";
import { Button } from "@/components/ui/button";

export async function UserDashboard({ locale, token }: { locale: string; token: string }) {
  const t = await getTranslations({ locale, namespace: 'Dashboard' });

  // 1. DİNAMİK HOST BİLGİSİNİ AL (Örn: localhost:3001 veya saas.com)
  const headersList = await headers();
  const host = headersList.get('host') || 'localhost:3001';
  // Localhost ise http, canlı sunucudaysa https protokolünü seçiyoruz
  const protocol = host.includes('localhost') ? 'http' : 'https'; 

  let userData = null;
  let fetchError = "";
  let needsRefresh = false;

  try {
    const response = await fetch("http://127.0.0.1:3000/api/v1/auth/me", {
      headers: { "Authorization": `Bearer ${token}` },
      cache: 'no-store'
    });

    if (response.status === 401) {
      needsRefresh = true; 
    } else if (!response.ok) {
      const errText = await response.text();
      throw new Error(`HTTP ${response.status}: ${errText}`);
    } else {
      userData = await response.json();
    }
  } catch (error: any) {
    fetchError = error.message || error.toString();
  }

  if (needsRefresh) {
    redirect(`/api/auth/refresh?redirect=/${locale}/dashboard`);
  }

  if (fetchError || (!userData && !needsRefresh)) {
    return (
      <div className="container mx-auto p-20 text-center space-y-6">
        <AlertCircle className="w-16 h-16 text-destructive mx-auto animate-pulse" />
        <h1 className="text-2xl font-bold italic">Backend Bağlantısı Başarısız</h1>
        <div className="bg-destructive/10 border border-destructive/20 text-destructive p-4 rounded-xl max-w-lg mx-auto text-left font-mono text-sm break-words">
          <strong>HATA DETAYI:</strong> <br/>{fetchError}
        </div>
        <Button asChild variant="outline"><Link href="/dashboard">Yeniden Dene</Link></Button>
      </div>
    );
  }

  const planName = userData?.plan?.name || "Free";
  const tenantLimit = userData?.plan?.max_tenants || 1;
  const tenants = userData?.tenants || []; // YENİ: Şirketler Listesini aldık
  const createdTenants = tenants.length;
  const isLimitReached = createdTenants >= tenantLimit;
  const sessions = userData?.sessions || [];

  return (
    <div className="container mx-auto px-4 py-10 max-w-5xl space-y-8 animate-in fade-in duration-700">
      
      {/* ÜST BÖLÜM: PLAN VE LİMİT BİLGİSİ */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 bg-background border rounded-2xl shadow-sm space-y-4 border-l-4 border-l-primary">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-lg flex items-center gap-2 text-foreground/80">
              <CheckCircle2 className="w-5 h-5 text-primary" />{t('planInfo')}
            </h3>
            <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-bold rounded-full uppercase tracking-widest border border-primary/20">
              {planName}
            </span>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground font-medium">{t('tenantLimit')}</span>
              <span className="font-bold">{createdTenants} / {tenantLimit}</span>
            </div>
            <div className="w-full h-2.5 bg-secondary rounded-full overflow-hidden border">
              <div 
                className={`h-full transition-all duration-1000 ease-out ${isLimitReached ? 'bg-destructive' : 'bg-primary'}`} 
                style={{ width: `${Math.min((createdTenants / tenantLimit) * 100, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* ŞİRKET KURMA ALANI */}
        <div className={`relative p-6 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center text-center space-y-4 transition-all ${isLimitReached ? 'bg-muted/50 cursor-not-allowed opacity-80' : 'bg-background shadow-sm hover:border-primary/50 cursor-pointer group'}`}>
          {isLimitReached && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/40 backdrop-blur-[2px] rounded-2xl">
              <div className="bg-destructive text-destructive-foreground px-4 py-2 rounded-lg text-sm font-bold shadow-2xl border-2 border-white/20 flex items-center gap-2">
                <Lock className="w-4 h-4" />{t('limitReached')}
              </div>
            </div>
          )}
          <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10 group-hover:bg-primary/10 transition-colors">
            <Building2 className="w-10 h-10 text-primary" />
          </div>
          <h3 className="font-bold text-xl">{t('createTenant')}</h3>
          {isLimitReached ? (
            <Button disabled size="lg" className="w-full max-w-[220px] shadow-lg shadow-primary/20">
              <Plus className="w-5 h-5 mr-2" />{t('createTenant')}
            </Button>
          ) : (
            <Button asChild size="lg" className="w-full max-w-[220px] shadow-lg shadow-primary/20 transition-transform active:scale-95">
              <Link href={`/${locale}/dashboard/create-tenant`}>
                <Plus className="w-5 h-5 mr-2" />{t('createTenant')}
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* YENİ ORTA BÖLÜM: ÇALIŞMA ALANLARIM (ŞİRKETLER LİSTESİ) */}
      <div className="bg-background border rounded-2xl shadow-sm overflow-hidden border-t-4 border-t-blue-500/20">
        <div className="p-6 border-b bg-muted/20 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="space-y-1">
            <h3 className="font-bold text-xl flex items-center gap-2">
              <Building2 className="w-5 h-5 text-blue-500" />
              Çalışma Alanlarınız
            </h3>
            <p className="text-sm text-muted-foreground italic">Yönetici veya üye olduğunuz tüm şirketler burada listelenir.</p>
          </div>
        </div>
        
        <div className="divide-y">
          {tenants.length > 0 ? tenants.map((tenant: any) => {
            // Dinamik olarak Subdomain Linkini üretiyoruz (Örn: http://felfeci.localhost:3001/tr/dashboard)
            const tenantUrl = `${protocol}://${tenant.slug}.${host}/${locale}/dashboard`;

            return (
              <div key={tenant.id} className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-muted/50 transition-all group">
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 bg-blue-500/10 text-blue-600 rounded-xl flex items-center justify-center font-black text-2xl border border-blue-500/20 group-hover:scale-110 transition-transform shadow-sm">
                    {tenant.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-lg md:text-xl text-foreground">{tenant.name}</h4>
                    <a href={tenantUrl} className="text-sm text-muted-foreground font-medium flex items-center gap-1.5 hover:text-primary transition-colors">
                      <Globe className="w-3.5 h-3.5" />
                      {tenant.slug}.{host}
                    </a>
                  </div>
                </div>
                {/* Yönlendirme işlemi için zorunlu <a> etiketi kullanıyoruz ki Subdomain izole bir şekilde açılsın */}
                <Button asChild variant="secondary" className="w-full sm:w-auto mt-4 sm:mt-0 group-hover:bg-primary group-hover:text-primary-foreground transition-all shadow-sm">
                  <a href={tenantUrl}>
                    Panele Git
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </a>
                </Button>
              </div>
            );
          }) : (
            <div className="p-12 text-center text-muted-foreground flex flex-col items-center justify-center gap-4">
              <div className="p-4 bg-muted rounded-full">
                <Building2 className="w-8 h-8 text-muted-foreground/50" />
              </div>
              <p className="italic font-medium">Henüz bir çalışma alanınız bulunmuyor.<br/>Yukarıdaki butondan ilk şirketinizi kurabilirsiniz.</p>
            </div>
          )}
        </div>
      </div>

      {/* ALT BÖLÜM: OTURUM YÖNETİMİ */}
      <div className="bg-background border rounded-2xl shadow-sm overflow-hidden border-t-4 border-t-destructive/20">
        <div className="p-6 border-b bg-muted/20 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="space-y-1">
            <h3 className="font-bold text-xl flex items-center gap-2">
              <Monitor className="w-5 h-5 text-primary" />{t('sessions')}
            </h3>
            <p className="text-sm text-muted-foreground italic">Hesabınıza şu an erişimi olan gerçek cihazlar listeleniyor.</p>
          </div>
          <LogoutAllButton 
            title={t('logoutConfirmTitle')} desc={t('logoutConfirmDesc')}
            cancelText={t('cancel')} confirmText={t('confirm')} btnText={t('logoutAll')}
          />
        </div>
        
        <div className="divide-y">
          {sessions.length > 0 ? sessions.map((session: any) => (
            <div key={session.id} className="p-6 flex items-center justify-between hover:bg-muted/50 transition-all group">
              <div className="flex items-center gap-5">
                <div className="p-3 bg-secondary rounded-xl group-hover:scale-110 transition-transform">
                  {session.userAgent?.toLowerCase().includes("mobi") ? <Smartphone className="w-6 h-6 text-muted-foreground" /> : <Monitor className="w-6 h-6 text-muted-foreground" />}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-base md:text-lg">{session.userAgent || "Bilinmeyen Cihaz"}</span>
                    {session.isActive && <span className="text-[10px] bg-green-500/10 text-green-600 border border-green-500/20 px-2 py-0.5 rounded-full uppercase font-black tracking-tighter">Aktif Oturum</span>}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground font-medium">
                    <div className="flex items-center gap-1"><Globe className="w-3.5 h-3.5" />{session.ipAddress}</div>
                    <span>•</span><span>{new Date(session.lastActivity).toLocaleString(locale)}</span>
                  </div>
                </div>
              </div>
            </div>
          )) : (
            <div className="p-10 text-center text-muted-foreground italic">Henüz bir oturum verisi bulunamadı.</div>
          )}
        </div>
      </div>
    </div>
  );
}