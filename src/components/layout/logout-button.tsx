"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const LogoutButton = ({ text }: { text: string }) => {
  const router = useRouter();

  const handleLogout = async () => {
    // 1. Çerezleri sil
    document.cookie = "accessToken=; path=/; domain=localhost; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    document.cookie = "refreshToken=; path=/; domain=localhost; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    
    // (Localhost domain almazsa diye yedek temizleyici)
    document.cookie = "accessToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    document.cookie = "refreshToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";

    // Başarı mesajı göster
    toast.success("Başarıyla çıkış yapıldı");

    // 2. KESİN VE SERT YÖNLENDİRME (Hard Redirect)
    const hostname = window.location.hostname;
    const port = window.location.port ? `:${window.location.port}` : '';
    
    const isSubdomain = hostname !== 'localhost' && hostname.endsWith('.localhost');
    const mainDomain = isSubdomain ? hostname.split('.').slice(1).join('.') : hostname;
    
    // router.push() KULLANMIYORUZ! Tarayıcıyı fiziksel olarak ana domaine fırlatıyoruz:
    window.location.href = `${window.location.protocol}//${mainDomain}${port}/tr/login`;
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleLogout}
      className="flex items-center gap-2 text-destructive hover:text-destructive hover:bg-destructive/10 transition-colors"
    >
      <LogOut className="w-4 h-4" />
      <span>{text}</span>
    </Button>
  );
};