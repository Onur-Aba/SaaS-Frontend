"use client";

import { useEffect, Suspense } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";

const AuthSyncLogic = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    // API Rotamızdan gelen "Yenilendi" sinyalini yakala
    if (searchParams.get('refreshed') === 'true') {
      
      // 1. Sinyali URL'den sessizce sil (Kullanıcı çirkin bir URL görmesin)
      const params = new URLSearchParams(searchParams.toString());
      params.delete('refreshed');
      const newUrl = `${pathname}${params.toString() ? `?${params.toString()}` : ''}`;
      router.replace(newUrl, { scroll: false }); 
      
      // 2. KRİTİK: Next.js'e Header'ı ve Sayfayı zorla yeniden çizdir!
      router.refresh(); 
    }
  }, [searchParams, pathname, router]);

  return null;
};

export const AuthSync = () => {
  return (
    <Suspense fallback={null}>
      <AuthSyncLogic />
    </Suspense>
  );
};