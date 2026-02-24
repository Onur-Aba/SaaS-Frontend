"use client";

import { useState, useEffect } from 'react';
import { useLocale } from 'next-intl';
import { Building2, Globe, ArrowRight, Loader2, Info, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function CreateTenantPage() {
  const locale = useLocale();
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingPlan, setIsFetchingPlan] = useState(true);
  const [error, setError] = useState("");
  
  // Form State'leri
  const [companyName, setCompanyName] = useState("");
  const [slug, setSlug] = useState("");
  const [planId, setPlanId] = useState("");

  // 1. ADIM: Sayfa yüklenirken kullanıcının mevcut Plan ID'sini backend'den çek
  useEffect(() => {
    const fetchUserPlan = async () => {
      try {
        const token = document.cookie
          .split("; ")
          .find((row) => row.startsWith("accessToken="))
          ?.split("=")[1];

        if (!token) throw new Error("Oturum bulunamadı.");

        const res = await fetch("http://127.0.0.1:3000/api/v1/auth/me", {
          headers: { "Authorization": `Bearer ${token}` }
        });

        if (!res.ok) throw new Error("Kullanıcı bilgileri alınamadı.");
        const data = await res.json();
        
        // Kullanıcının plan_id'sini state'e kaydediyoruz
        if (data.plan && data.plan.id) {
          setPlanId(data.plan.id);
        } else {
          throw new Error("Aktif bir abonelik planı bulunamadı.");
        }
      } catch (err: any) {
        setError("Plan bilgisi çekilemedi: " + err.message);
      } finally {
        setIsFetchingPlan(false);
      }
    };

    fetchUserPlan();
  }, []);

  // 2. ADIM: Şirket adı yazıldıkça URL (Slug) formatını OTOMATİK oluştur
  useEffect(() => {
    const autoSlug = companyName
      .toLowerCase()
      .replace(/ğ/g, 'g')
      .replace(/ü/g, 'u')
      .replace(/ş/g, 's')
      .replace(/ı/g, 'i')
      .replace(/ö/g, 'o')
      .replace(/ç/g, 'c')
      .replace(/[^a-z0-9]/g, '-') // Harf ve rakam dışındakileri tire yap
      .replace(/-+/g, '-') // Birden fazla tireyi tek tire yap
      .replace(/^-|-$/g, ''); // Başındaki ve sonundaki tireleri sil
    
    setSlug(autoSlug);
  }, [companyName]);

  // 3. ADIM: Form Gönderme İşlemi (Tamamen DTO'ya Uygun)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      if (companyName.length < 3) {
        throw new Error("Şirket adı en az 3 karakter olmalıdır.");
      }

      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("accessToken="))
        ?.split("=")[1];

      if (!token) throw new Error("Oturum bulunamadı. Lütfen tekrar giriş yapın.");

      // SADECE DTO'NUN İSTEDİĞİ ALANLARI GÖNDERİYORUZ
      const response = await fetch("http://127.0.0.1:3000/api/v1/tenants", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          company_name: companyName, // 'name' yerine 'company_name' oldu
          slug: slug,
          plan_id: planId            // Backend'den çektiğimiz UUID
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        // Backend array (dizi) şeklinde hata gönderirse birleştirip gösterelim
        const errorMsg = Array.isArray(errorData.message) 
            ? errorData.message.join(" | ") 
            : errorData.message;
        throw new Error(errorMsg || "Şirket oluşturulurken bir hata oluştu.");
      }

      // BAŞARILI! YENİ SUBDOMAIN'E (ALT ALAN ADINA) YÖNLENDİR
      const currentHost = window.location.host; 
      const protocol = window.location.protocol;
      const newTenantUrl = `${protocol}//${slug}.${currentHost}/${locale}/dashboard`;
      
      window.location.href = newTenantUrl;

    } catch (err: any) {
      setError(err.message);
      setIsLoading(false);
    }
  };

  if (isFetchingPlan) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
        <p className="text-muted-foreground animate-pulse">Kurulum verileri hazırlanıyor...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10 max-w-3xl animate-in fade-in zoom-in-95 duration-500">
      
      <div className="text-center space-y-3 mb-10">
        <div className="inline-flex p-4 bg-primary/10 rounded-full mb-2 border border-primary/20">
          <Building2 className="w-10 h-10 text-primary" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">Yeni Bir Çalışma Alanı Oluştur</h1>
        <p className="text-muted-foreground">Eksiksiz bir deneyim için şirketinizi veya organizasyonunuzu kaydedin.</p>
      </div>

      <div className="bg-background border rounded-2xl shadow-xl overflow-hidden">
        <div className="p-6 md:p-10">
          
          {error && (
            <div className="p-4 mb-6 bg-destructive/10 border border-destructive/20 text-destructive rounded-xl text-sm font-medium flex items-center gap-3">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <div className="flex-1">{error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            
            {/* Şirket Adı */}
            <div className="space-y-3">
              <label htmlFor="companyName" className="text-sm font-semibold flex items-center gap-2">
                Şirket / Organizasyon Adı
              </label>
              <input
                id="companyName"
                type="text"
                required
                minLength={3}
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Örn: Özdemir Yazılım"
                className="w-full px-4 py-3 bg-muted/50 border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-medium"
              />
            </div>

            {/* Otomatik Oluşturulan URL Önizlemesi (Girdi Kutusu Değil!) */}
            <div className="space-y-3 p-6 bg-secondary/30 rounded-2xl border border-secondary">
              <label className="text-sm font-semibold flex items-center gap-2">
                <Globe className="w-4 h-4 text-muted-foreground" />
                Sisteme Giriş Adresiniz (Otomatik Oluşturulur)
              </label>
              <p className="text-xs text-muted-foreground">
                Müşterileriniz ve ekibiniz sisteme bu size özel bağlantı üzerinden giriş yapacaktır.
              </p>
              
              <div className="mt-4 flex items-center p-4 bg-background border border-primary/20 rounded-xl shadow-inner overflow-hidden">
                <div className="flex items-baseline font-mono text-sm sm:text-base whitespace-nowrap overflow-x-auto custom-scrollbar">
                  <span className="text-muted-foreground">http://</span>
                  <span className={`font-bold transition-colors ${slug ? 'text-primary' : 'text-muted-foreground/50'}`}>
                    {slug || "sirket-adiniz"}
                  </span>
                  <span className="text-muted-foreground">.localhost:3001</span>
                </div>
              </div>
            </div>

            {/* Submit Butonu */}
            <Button type="submit" size="lg" disabled={isLoading || companyName.length < 3 || !slug || !planId} className="w-full text-base h-14 shadow-lg shadow-primary/25">
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                  Çalışma Alanı Hazırlanıyor...
                </>
              ) : (
                <>
                  Şirketi Kur ve Alanıma Git
                  <ArrowRight className="w-5 h-5 ml-2" />
                </>
              )}
            </Button>

          </form>
        </div>
      </div>
    </div>
  );
}