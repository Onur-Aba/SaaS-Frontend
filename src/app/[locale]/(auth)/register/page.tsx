"use client";

import { useState, useRef, FormEvent } from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ReCAPTCHA from "react-google-recaptcha";
import { Loader2, Mail, Lock, User, Check, Circle } from "lucide-react";
import { toast, Toaster } from "sonner";

export default function RegisterPage() {
  const t = useTranslations("Auth");
  const router = useRouter();
  const recaptchaRef = useRef<ReCAPTCHA>(null);
  
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
  });

  // Şifre Gereksinimleri Kontrolü (Dinamik)
  const reqs = {
    minLength: formData.password.length >= 8,
    hasUppercase: /[A-Z]/.test(formData.password),
    hasLowercase: /[a-z]/.test(formData.password),
    hasNumber: /[0-9]/.test(formData.password),
  };

  const attemptRegister = async (recaptchaToken: string) => {
    try {
      const payload = { ...formData, recaptchaToken };
      
      const response = await fetch("http://localhost:3000/api/v1/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        let errorMessage = data.message;
        if (Array.isArray(data.message)) {
          errorMessage = data.message[0];
        }
        throw new Error(errorMessage || "Kayıt başarısız");
      }

      toast.success("Kayıt başarılı! Lütfen giriş yapın.");
      router.push("/login");
      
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
    
    await attemptRegister(token);
    recaptchaRef.current?.reset();
  };

  // Dinamik Liste Elemanı Bileşeni (Kod tekrarını önlemek için)
  const RequirementItem = ({ isMet, text }: { isMet: boolean; text: string }) => (
    <div className={`flex items-center gap-2 text-xs transition-colors duration-300 ${isMet ? 'text-green-500 font-medium' : 'text-muted-foreground'}`}>
      {isMet ? <Check className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
      <span>{text}</span>
    </div>
  );

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4 py-12">
      <Toaster position="top-center" richColors />
      
      <ReCAPTCHA
        ref={recaptchaRef}
        size="invisible"
        sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || ""}
        onChange={onCaptchaChange}
      />

      <div className="w-full max-w-md p-8 space-y-6 bg-background border rounded-2xl shadow-sm">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">{t("registerTitle")}</h1>
          <p className="text-sm text-muted-foreground">{t("registerSubtitle")}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t("firstNameLabel")}</label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                <input
                  type="text"
                  required
                  placeholder={t("firstNamePlaceholder")}
                  className="w-full pl-10 pr-4 py-2 border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  value={formData.first_name}
                  onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t("lastNameLabel")}</label>
              <input
                type="text"
                required
                placeholder={t("lastNamePlaceholder")}
                className="w-full px-4 py-2 border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                value={formData.last_name}
                onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">{t("emailLabel")}</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
              <input
                type="email"
                required
                placeholder={t("emailPlaceholder")}
                className="w-full pl-10 pr-4 py-2 border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">{t("passwordLabel")}</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
              <input
                type="password"
                required
                placeholder={t("passwordPlaceholder")}
                className="w-full pl-10 pr-4 py-2 border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>
            
            {/* Şifre Gereksinimleri Dinamik Listesi */}
            <div className="mt-2 space-y-1.5 p-3 bg-muted/50 rounded-lg border">
              <RequirementItem isMet={reqs.minLength} text={t("passwordReqMinLength")} />
              <RequirementItem isMet={reqs.hasUppercase} text={t("passwordReqUppercase")} />
              <RequirementItem isMet={reqs.hasLowercase} text={t("passwordReqLowercase")} />
              <RequirementItem isMet={reqs.hasNumber} text={t("passwordReqNumber")} />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || !reqs.minLength || !reqs.hasUppercase || !reqs.hasLowercase || !reqs.hasNumber}
            className="w-full flex justify-center items-center py-2.5 px-4 rounded-md bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : t("submitRegister")}
          </button>
        </form>

        <div className="text-center text-sm">
          <span className="text-muted-foreground">{t("haveAccount")} </span>
          <Link href="/login" className="font-semibold text-primary hover:underline">
            {t("submitLogin")}
          </Link>
        </div>
      </div>
    </div>
  );
}