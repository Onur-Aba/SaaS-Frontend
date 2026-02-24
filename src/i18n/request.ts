import { getRequestConfig } from 'next-intl/server';
import { locales, defaultLocale } from './settings';

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;
  
  if (!locale || !locales.includes(locale as any)) {
    locale = defaultLocale;
  }

  let messages = {};
  try {
    // Çeviri dosyasını çekmeyi dene
    messages = (await import(`../messages/${locale}.json`)).default;
  } catch (error) {
    // Eğer dosya bulunamazsa 404'e atma, terminale kırmızı hata bas!
    console.error(`[i18n HATASI] Çeviri dosyası bulunamadı: src/messages/${locale}.json`);
    console.error("Lütfen dosya yolunun ve JSON içeriğinin doğru olduğundan emin olun.");
  }

  return {
    locale,
    messages,
    timeZone: 'Europe/Istanbul'
  };
});