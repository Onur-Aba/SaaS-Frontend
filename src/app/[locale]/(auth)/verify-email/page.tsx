"use client";

import { useEffect, useState, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

// Asıl mantığın çalıştığı Client Bileşeni
function VerifyEmailContent() {
  const t = useTranslations("VerifyEmail");
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState<string>(t("verifying"));
  
  // React Strict Mode'da (Geliştirme ortamı) API'ye çift istek atılmasını engellemek için
  const hasFetched = useRef(false);

  useEffect(() => {
    if (hasFetched.current) return;
    
    if (!token) {
      setStatus("error");
      setMessage(t("noToken"));
      return;
    }

    const verifyEmail = async () => {
      hasFetched.current = true;
      try {
        const response = await fetch("http://localhost:3000/api/v1/auth/verify-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || t("error"));
        }

        // Başarılı durum
        setStatus("success");
        setMessage(data.message || t("success"));
      } catch (error: any) {
        setStatus("error");
        setMessage(error.message);
      }
    };

    verifyEmail();
  }, [token, t]);

  return (
    <div className="w-full max-w-md p-8 bg-background border rounded-2xl shadow-sm text-center space-y-6">
      <div className="flex justify-center">
        {status === "loading" && (
          <Loader2 className="h-16 w-16 text-primary animate-spin" />
        )}
        {status === "success" && (
          <CheckCircle2 className="h-16 w-16 text-green-500" />
        )}
        {status === "error" && (
          <XCircle className="h-16 w-16 text-destructive" />
        )}
      </div>

      <div className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
        <p className="text-muted-foreground">{message}</p>
      </div>

      {status !== "loading" && (
        <div className="pt-4">
          <Button asChild className="w-full">
            <Link href="/login">{t("goToLogin")}</Link>
          </Button>
        </div>
      )}
    </div>
  );
}

// Next.js useSearchParams için Suspense zorunluluğu
export default function VerifyEmailPage() {
  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4 py-12">
      <Suspense 
        fallback={
          <div className="flex items-center justify-center min-h-[200px]">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }
      >
        <VerifyEmailContent />
      </Suspense>
    </div>
  );
}