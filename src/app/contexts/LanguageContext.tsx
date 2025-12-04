import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Language = 'en' | 'vi' | 'auto';

interface LanguageContextType {
  language: Language;
  currentLanguage: 'en' | 'vi';
  changeLanguage: (lang: Language) => void;
}

export const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('auto');
  const [forceUpdate, setForceUpdate] = useState(0);

  useEffect(() => {
    // Load language from storage
    chrome.storage.sync.get(['language'], (result) => {
      const savedLanguage = result.language || 'auto';
      setLanguage(savedLanguage);
    });
  }, []);

  const detectBrowserLanguage = (): 'en' | 'vi' => {
    const browserLang = navigator.language.toLowerCase();
    if (browserLang.startsWith('vi')) {
      return 'vi';
    }
    return 'en';
  };

  const getCurrentLanguage = (): 'en' | 'vi' => {
    if (language === 'auto') {
      return detectBrowserLanguage();
    }
    return language;
  };

  const changeLanguage = (newLanguage: Language) => {
    setLanguage(newLanguage);
    chrome.storage.sync.set({ language: newLanguage });
    // Force re-render all consumers
    setForceUpdate(prev => prev + 1);
  };

  return (
    <LanguageContext.Provider 
      value={{ 
        language, 
        currentLanguage: getCurrentLanguage(),
        changeLanguage 
      }}
      key={forceUpdate} // Force re-mount on language change
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguageContext() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguageContext must be used within LanguageProvider');
  }
  return context;
}
