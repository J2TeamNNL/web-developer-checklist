import { CheckResults } from '@/shared/types';
import { useI18n } from '../hooks/useI18n';
import { getTranslation } from '@/shared/utils/i18nHelper';
import type { TranslationKey } from '@/shared/utils/i18nHelper';
import './ExportPanel.css';

interface ExportPanelProps {
  results: CheckResults | null;
  onCopy: () => void;
  onClose: () => void;
}

export function ExportPanel({ results, onCopy, onClose }: ExportPanelProps) {
  const { t, currentLanguage } = useI18n();
  
  if (!results) return null;

  const exportText = Object.values(results.categories)
    .flatMap(cat => cat.checks)
    .filter(check => check.status === 'fail')
    .map(check => {
      // Translate check name
      const nameKey = check.name || `check_${check.id}`;
      const translatedName = t(nameKey);
      
      // Try to translate message
      const msgKey = `msg_${check.id}_${check.status}` as TranslationKey;
      const translatedMsg = getTranslation(msgKey, currentLanguage as 'en' | 'vi');
      const message = (translatedMsg && translatedMsg !== msgKey) ? translatedMsg : (check.message || 'No details');
      
      return `- ${translatedName}: ${message}`;
    })
    .join('\n') || t('no_failed_checks');

  const handleCopy = async () => {
    await navigator.clipboard.writeText(exportText);
    onCopy();
  };

  return (
    <>
      <div className="export-overlay" onClick={onClose} />
      <div className="export-panel">
        <div className="export-header">
          <h3>{t('export_button')}</h3>
          <button className="export-close" onClick={onClose}>×</button>
        </div>
        <textarea 
          readOnly 
          value={exportText} 
          className="export-textarea"
          placeholder={t('no_incomplete_checks')}
        />
        <button onClick={handleCopy} className="export-copy-btn">
          📋 {t('copy_button')}
        </button>
      </div>
    </>
  );
}
