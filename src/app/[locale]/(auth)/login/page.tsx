"use client";

import { useState, useRef, FormEvent } from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ReCAPTCHA from "react-google-recaptcha";
import { Loader2, Mail, Lock } from "lucide-react";
import { toast, Toaster } from "sonner"; 

export default function LoginPage() {
  const t = useTranslations("Auth");
  const router = useRouter();
  const recaptchaRef = useRef<ReCAPTCHA>(null);
  
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    identifier: "",
    password: "",
  });

  const attemptLogin = async (recaptchaToken: string) => {
    try {
      const payload = { ...formData, recaptchaToken };
      
      const response = await fetch("http://localhost:3000/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Giriş başarısız");
      }

      // BAŞARILI GİRİŞ
      toast.success("Başarıyla giriş yapıldı!");
      
      // --- AKILLI ÇEREZ (COOKIE) DOMAIN BELİRLEYİCİ ---
      const hostname = window.location.hostname;
      // Eğer localhost'taysak domain parametresini hiç göndermiyoruz (Tarayıcı varsayılanı kullanır).
      // Eğer canlıdaysak (Örn: app.saas.com), tüm alt alan adlarında geçerli olması için ".saas.com" yapıyoruz.
      const domainParam = hostname.includes("localhost") 
        ? "" 
        : `domain=.${hostname.split('.').slice(-2).join('.')};`;

      document.cookie = `accessToken=${data.accessToken}; path=/; ${domainParam} max-age=${15 * 60}; SameSite=Lax`;
      document.cookie = `refreshToken=${data.refreshToken}; path=/; ${domainParam} max-age=${7 * 24 * 60 * 60}; SameSite=Lax`;
      // ------------------------------------------------
      
      router.push("/dashboard");
      router.refresh();
      
    } catch (error: any) {
      toast.error(error.message);
      setIsLoading(false); 
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true); 
    recaptchaRef.current?.execute(); 
  };

  const onCaptchaChange = async (token: string | null) => {
    if (!token) {
      setIsLoading(false);
      return;
    }
    
    await attemptLogin(token);
    recaptchaRef.current?.reset();
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4">
      <Toaster position="top-center" richColors />
      
      <ReCAPTCHA
        ref={recaptchaRef}
        size="invisible"
        sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || ""}
        onChange={onCaptchaChange}
      />

      <div className="w-full max-w-md p-8 space-y-6 bg-background border rounded-2xl shadow-sm">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">{t("loginTitle")}</h1>
          <p className="text-sm text-muted-foreground">{t("loginSubtitle")}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">{t("identifierLabel")}</label>
            <div className="relative">
              <span className="absolute left-3 top-3 text-muted-foreground">
                <Mail className="h-5 w-5" />
              </span>
              <input
                type="text"
                required
                placeholder={t("identifierPlaceholder")}
                className="w-full pl-10 pr-4 py-2 border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                value={formData.identifier}
                onChange={(e) => setFormData({ ...formData, identifier: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">{t("passwordLabel")}</label>
            <div className="relative">
              <span className="absolute left-3 top-3 text-muted-foreground">
                <Lock className="h-5 w-5" />
              </span>
              <input
                type="password"
                required
                placeholder={t("loginPasswordPlaceholder")}
                className="w-full pl-10 pr-4 py-2 border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex justify-center items-center py-2.5 px-4 rounded-md bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : t("submitLogin")}
          </button>
        </form>

        <div className="text-center text-sm">
          <span className="text-muted-foreground">{t("noAccount")} </span>
          <Link href="/register" className="font-semibold text-primary hover:underline">
            {t("submitRegister")}
          </Link>
        </div>
      </div>
    </div>
  );
}