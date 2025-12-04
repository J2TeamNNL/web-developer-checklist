// Import messages from locale files
import enMessages from '../../../public/_locales/en/messages.json';
import viMessages from '../../../public/_locales/vi/messages.json';

export type Locale = 'en' | 'vi';

// Type for message keys
export type MessageKey = keyof typeof enMessages;

// Messages map
const messages: Record<Locale, Record<string, string>> = {
  en: Object.fromEntries(
    Object.entries(enMessages).map(([key, value]) => [key, value.message])
  ),
  vi: Object.fromEntries(
    Object.entries(viMessages).map(([key, value]) => [key, value.message])
  ),
};

/**
 * Get translated message by key and locale
 */
export function getMessage(key: string, locale: Locale): string {
  return messages[locale]?.[key] || key;
}

/**
 * Get all messages for a locale
 */
export function getMessages(locale: Locale): Record<string, string> {
  return messages[locale] || messages.en;
}

export default messages;
