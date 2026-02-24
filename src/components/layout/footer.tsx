import { useTranslations } from 'next-intl';

export const Footer = () => {
  const t = useTranslations('Common');
  
  return (
    <footer className="w-full border-t py-6 bg-background">
      <div className="container mx-auto px-4 text-center">
        <p className="text-sm text-muted-foreground italic">
          developed by onur aba
        </p>
      </div>
    </footer>
  );
};