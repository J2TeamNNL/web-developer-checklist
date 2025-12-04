import { useLanguageContext } from '../contexts/LanguageContext';
import { getMessage } from '@/shared/i18n/messages';
import type { Locale } from '@/shared/i18n/messages';

export function useI18n() {
  const { currentLanguage } = useLanguageContext();

  const t = (key: string): string => {
    return getMessage(key, currentLanguage as Locale);
  };

  return { t, currentLanguage };
}
