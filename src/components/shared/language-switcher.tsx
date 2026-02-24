"use client"

import { useLocale } from 'next-intl';
import { useRouter, usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useTransition } from 'react';

export function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  
  // React'in geçiş yöneticisi: Arka planda yüklemeyi sağlar
  const [isPending, startTransition] = useTransition();

  const toggleLanguage = () => {
    const nextLocale = locale === 'tr' ? 'en' : 'tr';
    const newPath = pathname.replace(`/${locale}`, `/${nextLocale}`);

    // Yönlendirme işlemini transition içine alıyoruz
    startTransition(() => {
      // push yerine replace kullanmak kullanıcının tarayıcı geçmişini 
      // (geri butonunu) dillerle doldurmamak için en iyi pratiktir.
      router.replace(newPath, { scroll: false }); 
    });
  };

  return (
    <Button 
      variant="ghost" 
      size="sm" 
      onClick={toggleLanguage} 
      disabled={isPending}
      // Geçiş sırasındayken butonun hafif soluk görünmesini sağlayarak 
      // kullanıcıya "işlem yapılıyor" hissiyatı veriyoruz.
      className={`font-bold transition-opacity ${isPending ? 'opacity-50' : 'opacity-100'}`}
    >
      {locale === 'tr' ? 'EN' : 'TR'}
    </Button>
  );
}