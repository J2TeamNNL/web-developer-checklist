import { useState } from 'react';
import { CheckResult } from '@/shared/types';
import { useI18n } from '../hooks/useI18n';
import { getTranslation } from '@/shared/utils/i18nHelper';
import type { TranslationKey } from '@/shared/utils/i18nHelper';
import './CheckItem.css';

interface CheckItemProps {
  check: CheckResult;
}

export function CheckItem({ check }: CheckItemProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { t, currentLanguage } = useI18n();

  const getStatusIcon = () => {
    switch (check.status) {
      case 'pass':
        return '✓';
      case 'fail':
        return '✗';
      case 'na':
        return '?';
      case 'loading':
        return '...';
    }
  };

  return (
    <li className={`check-item check-item--${check.status}`}>
      <div className="check-item-wrapper" onClick={() => setIsOpen(!isOpen)}>
        <span className="check-icon">{getStatusIcon()}</span>
        <span className="check-name">{check.name ? t(check.name) : t(`check_${check.id}`)}</span>
        <span className={`arrow ${isOpen ? 'arrow--open' : ''}`}>▶</span>
      </div>
      {isOpen && (
        <div className="check-details">
          {check.id && (
            <p className="check-description">
              {getTranslation(`desc_${check.id}` as TranslationKey, currentLanguage as 'en' | 'vi')}
            </p>
          )}
          {check.message && (
            <p className="check-message">
              {/* Try to translate message, fallback to original */}
              {(() => {
                const msgKey = `msg_${check.id}_${check.status}` as TranslationKey;
                const translated = getTranslation(msgKey, currentLanguage as 'en' | 'vi');
                // If translation exists and differs from key, use it
                if (translated && translated !== msgKey) {
                  // Handle dynamic parts like counts
                  if (check.message.match(/\d+/)) {
                    const count = check.message.match(/\d+/)?.[0];
                    return check.message.includes('chars') 
                      ? `${translated} (${count} chars)`
                      : count ? `${count} ${translated}` : translated;
                  }
                  return translated;
                }
                // Fallback to original message
                return check.message;
              })()}
            </p>
          )}
          {check.details && <pre className="check-details-text">{JSON.stringify(check.details, null, 2)}</pre>}
          {check.link && (
            <a href={check.link} target="_blank" rel="noopener noreferrer" className="check-link">
              {t('learn_more')} →
            </a>
          )}
        </div>
      )}
    </li>
  );
}
