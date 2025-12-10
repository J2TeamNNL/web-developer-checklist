import { useState, useEffect } from 'react';
import { CheckResults } from '@/shared/types';
import { Header } from './components/Header';
import { CategorySection } from './components/CategorySection';
import { ProgressBar } from './components/ProgressBar';
import { Footer } from './components/Footer';
import { useToast } from './hooks/useToast';
import { useFilter } from './hooks/useFilter';
import { useI18n } from './hooks/useI18n';
import { Toast } from './components/Toast';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { FilterDropdown } from './components/FilterDropdown';
import { ReportBugButton } from './components/ReportBugButton';
import { ExportPanel } from './components/ExportPanel';
import './App.css';

function App() {
  const [results, setResults] = useState<CheckResults | null>(null);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState({ current: 0, total: 36, checkName: '' });
  const [showExportPanel, setShowExportPanel] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { toasts, showToast, removeToast } = useToast();
  const { showIncompleteOnly, setShowIncompleteOnly, filteredResults } = useFilter(results);
  const { t } = useI18n();

  useEffect(() => {
    console.log('🚀 [App] Extension loaded');

    // Listen for results from content script
    chrome.runtime.onMessage.addListener((message) => {
      console.log('📨 [App] Message received:', message.type);
      if (message.type === 'CHECK_COMPLETE') {
        setResults(message.data);
        setLoading(false);
      } else if (message.type === 'CHECK_PROGRESS') {
        setProgress(message.data);
      }
    });

    console.log('🔍 [App] Finding target tab...');

    // Get all tabs and find a valid one to analyze
    chrome.tabs.query({}, (tabs) => {
      console.log(`📑 [App] Found ${tabs.length} total tabs`);
      // Find the most recent non-extension, non-chrome tab
      const validTabs = tabs.filter(
        (tab) =>
          tab.url && !tab.url.startsWith('chrome://') && !tab.url.startsWith('chrome-extension://')
      );

      // Get the first valid tab
      const targetTab = validTabs[0];

      if (targetTab?.id) {
        const tabId = targetTab.id;

        // Get content script filename from manifest
        const getContentScriptFile = async (): Promise<string> => {
          try {
            const manifest = chrome.runtime.getManifest();
            const resourceGroup = manifest.web_accessible_resources?.[0];
            if (
              resourceGroup &&
              typeof resourceGroup === 'object' &&
              'resources' in resourceGroup
            ) {
              const resources = resourceGroup.resources || [];
              const contentScript = resources.find(
                (r: string) => r.includes('index.ts-') && r.endsWith('.js')
              );
              if (contentScript) return contentScript;
            }
            return 'assets/index.ts-wh3yCm_n.js'; // fallback
          } catch {
            return 'assets/index.ts-wh3yCm_n.js'; // fallback
          }
        };

        // Try to send message with automatic retry and injection
        const sendMessage = async () => {
          try {
            // First attempt
            console.log('🔔 Sending message to tab...');
            await chrome.tabs.sendMessage(tabId, { type: 'RUN_CHECKS' });
            console.log('✅ Message sent successfully!');
          } catch (firstError) {
            console.log('⚠️ First attempt failed, injecting script...');

            try {
              // Get content script filename from manifest
              const contentScriptFile = await getContentScriptFile();
              console.log('📦 Content script file:', contentScriptFile);

              // Inject content script
              await chrome.scripting.executeScript({
                target: { tabId },
                files: [contentScriptFile],
              });
              console.log('💉 Script injected, waiting for initialization...');

              // Wait and retry multiple times with increasing delays
              const retries = 3;
              let success = false;

              for (let i = 0; i < retries && !success; i++) {
                await new Promise((resolve) => setTimeout(resolve, 1000 * (i + 1)));

                try {
                  console.log(`🔔 Retry ${i + 1}/${retries}...`);
                  await chrome.tabs.sendMessage(tabId, { type: 'RUN_CHECKS' });
                  console.log('✅ Message sent after injection!');
                  success = true;
                } catch (retryError) {
                  if (i === retries - 1) {
                    throw retryError;
                  }
                  console.log(`⏳ Retry ${i + 1} failed, waiting longer...`);
                }
              }
            } catch (secondError) {
              console.error('❌ Failed after injection:', secondError);

              // Detect error type
              const errorMessage = String(secondError);
              let errorKey = 'error_injection_failed';

              if (
                errorMessage.includes('Content Security Policy') ||
                errorMessage.includes('CSP')
              ) {
                errorKey = 'error_csp_blocked';
              } else if (
                errorMessage.includes('Cannot access') ||
                errorMessage.includes('chrome://')
              ) {
                errorKey = 'error_chrome_page';
              }

              setError(errorKey);
              setLoading(false);
            }
          }
        };

        sendMessage();
      } else {
        setError('error_no_valid_tab');
        setLoading(false);
      }
    });
  }, []);

  if (loading) {
    const progressPercent =
      progress.total > 0 ? Math.round((progress.current / progress.total) * 100) : 0;

    return (
      <div className="app">
        <Header />
        <div className="loading">
          <div className="spinner"></div>
          <p>{t('analyzing_website')}</p>
          <div className="progress-container">
            <div className="progress-bar-wrapper">
              <div className="progress-bar-fill" style={{ width: `${progressPercent}%` }}></div>
            </div>
            <p className="progress-text">
              {progress.current}/{progress.total} - {progress.checkName || 'Preparing...'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!results) {
    return (
      <div className="app">
        <Header />
        <div className="error">
          <p>{t(error || 'failed_to_analyze')}</p>
        </div>
      </div>
    );
  }

  const totalPassed = Object.values(results.categories).reduce(
    (sum, cat) => sum + cat.summary.passed,
    0
  );
  const totalChecks = Object.values(results.categories).reduce(
    (sum, cat) => sum + cat.summary.total,
    0
  );

  return (
    <div className="app">
      <Header />

      {/* Toolbar */}
      <div className="toolbar">
        <LanguageSwitcher
          onLanguageChange={(lang) => {
            console.log('🌍 [User] Changed language to:', lang);
            showToast(t('toast_language_changed'), 'info');
          }}
        />

        <FilterDropdown
          showIncompleteOnly={showIncompleteOnly}
          onToggle={(incomplete) => {
            console.log('🔍 [User] Filter toggled:', incomplete ? 'incomplete only' : 'all checks');
            setShowIncompleteOnly(incomplete);
            showToast(incomplete ? t('showing_incomplete_only') : t('showing_all_checks'), 'info');
          }}
        />

        <button
          className="export-btn"
          onClick={() => {
            console.log('📋 [User] Export button clicked');
            setShowExportPanel(true);
          }}
          title={t('export_report_button')}
        >
          📊 {t('export_report_button')}
        </button>

        <ReportBugButton />
      </div>

      <div className="content">
        <ProgressBar passed={totalPassed} total={totalChecks} />
        <div className="results">
          {Object.values(filteredResults?.categories || {}).map((category) => (
            <CategorySection key={category.name} category={category} />
          ))}
        </div>
      </div>

      {showExportPanel && (
        <ExportPanel
          results={results}
          onCopy={() => {
            showToast(t('toast_copied'), 'success');
            setShowExportPanel(false);
          }}
          onClose={() => setShowExportPanel(false)}
        />
      )}

      <Toast toasts={toasts} onClose={removeToast} />
      <Footer />
    </div>
  );
}

export default App;
