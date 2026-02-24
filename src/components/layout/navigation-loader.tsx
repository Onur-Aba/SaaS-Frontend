"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";

function LoaderLogic() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setIsLoading(false);
  }, [pathname, searchParams]);

  useEffect(() => {
    const handleAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const anchor = target.closest("a");

      if (!anchor || !anchor.href) return;
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      if (anchor.target === "_blank") return;

      try {
        const targetUrl = new URL(anchor.href);
        const currentUrl = new URL(window.location.href);

        const targetPath = targetUrl.pathname.replace(/\/$/, "");
        const currentPath = currentUrl.pathname.replace(/\/$/, "");

        if (
          targetUrl.origin === currentUrl.origin &&
          targetPath === currentPath &&
          targetUrl.search === currentUrl.search
        ) {
          e.preventDefault(); 
          e.stopPropagation(); 
          return; 
        }

        if (
          targetUrl.origin === currentUrl.origin &&
          (targetPath !== currentPath || targetUrl.search !== currentUrl.search)
        ) {
          timeoutRef.current = setTimeout(() => {
            setIsLoading(true);
          }, 300);
        }
      } catch (err) {}
    };

    document.addEventListener("click", handleAnchorClick, true);

    return () => {
      document.removeEventListener("click", handleAnchorClick, true);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  if (!isLoading) return null;

  // --- DEĞİŞTİRİLEN KISIM: ZARİF ÜST İLERLEME ÇUBUĞU (TOP PROGRESS BAR) ---
  return (
    <>
      <div className="fixed top-0 left-0 z-[99999] w-full h-1 bg-primary/20 overflow-hidden">
        <div className="h-full bg-primary w-1/2 absolute top-0 left-0 rounded-full animate-progress-bar" />
      </div>
      
      {/* Tailwind dışında özel bir animasyon gerektiği için inline style kullanıyoruz */}
      <style>{`
        @keyframes slideRight {
          0% { left: -50%; width: 50%; }
          50% { left: 25%; width: 75%; }
          100% { left: 100%; width: 50%; }
        }
        .animate-progress-bar {
          animation: slideRight 1.5s ease-in-out infinite;
        }
      `}</style>
    </>
  );
}

export const NavigationLoader = () => {
  return (
    <Suspense fallback={null}>
      <LoaderLogic />
    </Suspense>
  );
};