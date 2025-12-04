import { CheckResult } from '@/shared/types';

export async function checkIOSIntegration(): Promise<CheckResult> {
  const appleLinks = document.querySelectorAll('link[rel^="apple-"]');
  const hasAppleIntegration = appleLinks.length > 0;

  return {
    id: 'ios_integration',
    name: 'check_ios_integration',
    status: hasAppleIntegration ? 'pass' : 'fail',
    message: hasAppleIntegration
      ? `${appleLinks.length} Apple iOS meta tags found`
      : 'No Apple iOS integration found',
    link: 'https://developer.apple.com/design/human-interface-guidelines/web-apps',
    description: 'iOS integration',
  };
}
