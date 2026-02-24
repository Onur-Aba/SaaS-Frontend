"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Loader2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface Props {
  title: string;
  desc: string;
  cancelText: string;
  confirmText: string;
  btnText: string;
}

export const LogoutAllButton = ({ title, desc, cancelText, confirmText, btnText }: Props) => {
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogoutAll = async () => {
    setLoading(true);
    try {
      // Çerezden token'ı al
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("accessToken="))
        ?.split("=")[1];

      // Backend Entegrasyonu (AuthController: logout-all)
      const response = await fetch("http://localhost:3000/api/v1/auth/logout-all", {
        method: "POST",
        headers: { 
          "Authorization": `Bearer ${token}` // Gerçek JWT token gönderilir
        }
      });

      if (!response.ok) throw new Error("Çıkış yapılamadı");

      // Çerezleri temizle
      document.cookie = "accessToken=; path=/; domain=localhost; expires=Thu, 01 Jan 1970 00:00:00 GMT";
      document.cookie = "refreshToken=; path=/; domain=localhost; expires=Thu, 01 Jan 1970 00:00:00 GMT";
      
      // (Localhost domain almazsa diye yedek temizleyici)
      document.cookie = "accessToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
      document.cookie = "refreshToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
      
      toast.success("Tüm oturumlar başarıyla kapatıldı.");
      
      // 2. KESİN VE SERT YÖNLENDİRME (Hard Redirect)
      const hostname = window.location.hostname;
      const port = window.location.port ? `:${window.location.port}` : '';
      
      const isSubdomain = hostname !== 'localhost' && hostname.endsWith('.localhost');
      const mainDomain = isSubdomain ? hostname.split('.').slice(1).join('.') : hostname;
      
      // router.push() KULLANMIYORUZ! Tarayıcıyı fiziksel olarak ana domaine fırlatıyoruz:
      window.location.href = `${window.location.protocol}//${mainDomain}${port}/tr/login`;
      router.refresh();
    } catch (error) {
      toast.error("İşlem sırasında bir hata oluştu.");
    } finally {
      setLoading(false);
      setShowConfirm(false);
    }
  };

  return (
    <>
      <Button 
        variant="outline" 
        className="text-destructive hover:bg-destructive/10 border-destructive/30"
        onClick={() => setShowConfirm(true)}
      >
        <LogOut className="w-4 h-4 mr-2" />
        {btnText}
      </Button>

      {/* PROFESYONEL ONAY MODALI (Custom Overlay) */}
      {showConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-background border shadow-2xl rounded-2xl p-6 space-y-6">
            <div className="flex items-center gap-4 text-destructive">
              <div className="p-3 bg-destructive/10 rounded-full">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h4 className="text-xl font-bold">{title}</h4>
            </div>
            
            <p className="text-muted-foreground leading-relaxed">
              {desc}
            </p>

            <div className="flex items-center gap-3 pt-2">
              <Button 
                variant="ghost" 
                className="flex-1" 
                onClick={() => setShowConfirm(false)}
                disabled={loading}
              >
                {cancelText}
              </Button>
              <Button 
                variant="destructive" 
                className="flex-1" 
                onClick={handleLogoutAll}
                disabled={loading}
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                {confirmText}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};