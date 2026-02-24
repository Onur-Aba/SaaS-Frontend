"use client";

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useLocale } from 'next-intl';
import { Loader2, Building2, CheckCircle2, ShieldAlert, ArrowRight, KeyRound, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

function AcceptInviteContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const locale = useLocale();

  // URL'den ?token=xxxxx parametresini alıyoruz
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Sayfa açıldığında token var mı kontrolü
  useEffect(() => {
    if (!token) {
      setErrorMsg("Geçersiz veya eksik davet bağlantısı. Lütfen e-postanızdaki linke tekrar tıklayın.");
    }
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    try {
      if (!token) throw new Error("Davet token'ı bulunamadı.");

      const response = await fetch("http://127.0.0.1:3000/api/v1/memberships/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          token: token, 
          password: password || undefined, // Boşsa backend'e undefined gönder
          username: username || undefined 
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Davet kabul edilirken bir hata oluştu.");
      }

      setSuccessMsg(data.message || "Davet başarıyla kabul edildi!");
      
      // 3 saniye sonra kullanıcıyı giriş yapması için login sayfasına yönlendir
      setTimeout(() => {
        router.push(`/${locale}/login`);
      }, 3000);

    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Eğer URL'de token yoksa direkt hata ekranı göster
  if (!token && errorMsg) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] animate-in fade-in duration-500">
        <div className="p-6 bg-destructive/10 rounded-full mb-6">
          <ShieldAlert className="w-16 h-16 text-destructive" />
        </div>
        <h1 className="text-3xl font-black tracking-tight mb-2">Davet Bağlantısı Geçersiz</h1>
        <p className="text-muted-foreground font-medium mb-6 text-center max-w-md">
          {errorMsg}
        </p>
        <Button asChild variant="outline">
          <Link href="/">Ana Sayfaya Dön</Link>
        </Button>
      </div>
    );
  }

  // Başarılı Davet Ekranı
  if (successMsg) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] animate-in zoom-in-95 duration-500">
        <div className="p-6 bg-green-500/10 rounded-full mb-6">
          <CheckCircle2 className="w-16 h-16 text-green-600" />
        </div>
        <h1 className="text-3xl font-black tracking-tight mb-2">Harika!</h1>
        <p className="text-muted-foreground font-medium mb-6 text-center max-w-md">
          {successMsg} <br/> Giriş sayfasına yönlendiriliyorsunuz...
        </p>
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  // Standart Davet Kabul Formu
  return (
    <div className="flex items-center justify-center min-h-[80vh] px-4 py-12 animate-in fade-in duration-500">
      <div className="w-full max-w-md bg-card border border-muted/40 shadow-2xl rounded-3xl overflow-hidden relative">
        
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary/40 via-primary to-primary/40" />

        <div className="p-8 sm:p-10 space-y-8">
          <div className="text-center space-y-3">
            <div className="inline-flex p-4 bg-primary/10 rounded-full border border-primary/20 mb-2">
              <Building2 className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">Çalışma Alanı Daveti</h1>
            <p className="text-sm text-muted-foreground font-medium">
              Ekibe katılmak için daveti onaylayın.
            </p>
          </div>

          {errorMsg && (
            <div className="p-4 bg-destructive/10 border border-destructive/20 text-destructive rounded-xl text-sm font-medium flex items-center gap-3">
              <ShieldAlert className="w-5 h-5 shrink-0" />
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Şık bir bilgilendirme kutusu */}
            <div className="p-4 bg-secondary/50 border border-secondary rounded-xl text-xs sm:text-sm font-medium text-secondary-foreground/80 space-y-2">
              <p>
                <strong>Zaten bir hesabınız var mı?</strong> <br />
                Aşağıdaki alanları boş bırakarak direkt "Kabul Et" butonuna basabilirsiniz.
              </p>
              <p>
                <strong>Sisteme ilk kez mi giriyorsunuz?</strong> <br />
                Lütfen hesabınızı oluşturmak için aşağıdaki alanları doldurun.
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold flex items-center gap-2">
                  <User className="w-4 h-4 text-primary" /> Kullanıcı Adı <span className="text-muted-foreground font-normal">(İsteğe bağlı)</span>
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="örn: johndoe"
                  className="w-full px-4 py-3 bg-background border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-primary" /> Yeni Şifre <span className="text-muted-foreground font-normal">(İsteğe bağlı)</span>
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Güçlü bir şifre belirleyin"
                  className="w-full px-4 py-3 bg-background border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                />
              </div>
            </div>

            <Button type="submit" size="lg" disabled={isLoading} className="w-full h-14 text-base shadow-lg shadow-primary/20">
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                  İşleminiz Yapılıyor...
                </>
              ) : (
                <>
                  Daveti Kabul Et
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

// Next.js 15 kuralı: useSearchParams() kullanılan componentler Suspense ile sarılmak zorundadır.
export default function AcceptInvitePage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-[80vh]">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    }>
      <AcceptInviteContent />
    </Suspense>
  );
}