import { useI18n } from '../hooks/useI18n';
import './ReportBugButton.css';

export function ReportBugButton() {
  const { t } = useI18n();
  const handleClick = () => {
    console.log('🐛 [User] Report Bug link clicked - Opening Messenger');
  };
  
  return (
    <a 
      href="https://www.messenger.com/t/j2teamnnl/" 
      target="_blank"
      rel="noopener noreferrer"
      className="report-bug-btn"
      onClick={handleClick}
      title={t('report_bug_button')}
    >
      🐛 {t('report_bug_button')}
    </a>
  );
}
