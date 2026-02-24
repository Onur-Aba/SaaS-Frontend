"use client"; 

import Link from 'next/link';
import { useTranslations, useLocale } from 'next-intl'; // useLocale eklendi
import { usePathname } from 'next/navigation'; 
import { useState, useEffect } from 'react'; // State ve Effect eklendi
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { LanguageSwitcher } from '@/components/shared/language-switcher';
import { User } from 'lucide-react';
import { LogoutButton } from './logout-button'; 

export const Header = ({ userEmail }: { userEmail?: string | null }) => {
  const t = useTranslations('Common');
  const locale = useLocale();
  const pathname = usePathname(); 
  
  // Bulunduğumuz ana domaini (localhost:3001) tutacak state
  const [mainAppUrl, setMainAppUrl] = useState<string | null>(null);

  useEffect(() => {
    // Sayfa yüklendiğinde tarayıcı adresine bakıyoruz
    const hostname = window.location.hostname;
    const port = window.location.port ? `:${window.location.port}` : '';
    const protocol = window.location.protocol;
    
    // Eğer ".localhost" içeriyorsa bu bir Şirket Subdomain'idir
    const isSubdomain = hostname !== 'localhost' && hostname.endsWith('.localhost');
    
    if (isSubdomain) {
      // Subdomain'i atıp ana domaini çıkarıyoruz (felfeci.localhost -> localhost)
      const mainDomain = hostname.split('.').slice(1).join('.');
      setMainAppUrl(`${protocol}//${mainDomain}${port}`);
    }
  }, []);

  const isSamePage = (path: string) => {
    if (!pathname) return false;
    return pathname.endsWith(path);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        
        {/* ========================================================= */}
        {/* 1. KRİTİK DEĞİŞİKLİK: LOGO İÇİN AKILLI YÖNLENDİRME */}
        {/* Eğer Subdomain'deysek <Link> yerine zorunlu <a> etiketi kullanıp ana domaine atıyoruz */}
        {mainAppUrl ? (
          <a href={`${mainAppUrl}/`} className="font-bold text-xl text-primary tracking-tight">
            SaaSLogo
          </a>
        ) : (
          <Link href="/" className="font-bold text-xl text-primary tracking-tight">
            SaaSLogo
          </Link>
        )}
        {/* ========================================================= */}
        
        <div className="flex items-center gap-4">
          <LanguageSwitcher />
          <ThemeToggle />
          
          <nav className="flex items-center gap-4 border-l pl-4 ml-2">
            {userEmail ? (
              // KULLANICI GİRİŞ YAPMIŞSA
              <div className="flex items-center gap-3">
                {isSamePage('/dashboard') ? (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium border bg-secondary/40 text-secondary-foreground/70 cursor-default select-none">
                    <div className="p-1 bg-primary/5 rounded-full"><User className="w-3.5 h-3.5 text-primary/40" /></div>
                    <span className="max-w-[150px] truncate">{userEmail}</span>
                  </div>
                ) : (
                  <Link href="/dashboard" className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all border bg-secondary text-secondary-foreground hover:bg-secondary/80 hover:border-primary/20 border-transparent">
                    <div className="p-1 bg-primary/10 rounded-full"><User className="w-3.5 h-3.5 text-primary" /></div>
                    <span className="max-w-[150px] truncate">{userEmail}</span>
                  </Link>
                )}
                
                {/* DOĞRUDAN ÇIKIŞ BUTONU (Zaten bir önceki adımda zorunlu yönlendirme yapmıştık) */}
                <LogoutButton text={t('logout')} />
              </div>
            ) : (
              // KULLANICI GİRİŞ YAPMAMIŞSA
              <div className="flex items-center gap-2">
                
                {/* ========================================================= */}
                {/* 2. KRİTİK DEĞİŞİKLİK: LOGIN / REGISTER İÇİN AKILLI YÖNLENDİRME */}
                {/* Subdomain'de oturumu düşen biri varsa, Login butonuna tıklayınca ana domaine gitmeli */}
                {isSamePage('/login') ? (
                  <span className="px-4 py-2 text-sm font-medium text-primary/50 cursor-default select-none">{t('login')}</span>
                ) : mainAppUrl ? (
                  <a href={`${mainAppUrl}/${locale}/login`} className="px-4 py-2 text-sm font-medium hover:text-primary transition-colors">{t('login')}</a>
                ) : (
                  <Link href="/login" className="px-4 py-2 text-sm font-medium hover:text-primary transition-colors">{t('login')}</Link>
                )}

                {isSamePage('/register') ? (
                  <span className="px-4 py-2 rounded-md bg-primary/50 text-primary-foreground/80 text-sm font-medium cursor-default select-none">{t('register')}</span>
                ) : mainAppUrl ? (
                  <a href={`${mainAppUrl}/${locale}/register`} className="px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-all shadow-sm active:scale-95">{t('register')}</a>
                ) : (
                  <Link href="/register" className="px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-all shadow-sm active:scale-95">{t('register')}</Link>
                )}
                {/* ========================================================= */}
                
              </div>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};