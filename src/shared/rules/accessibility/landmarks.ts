import { CheckResult } from '@/shared/types';

export async function checkLandmarks(): Promise<CheckResult> {
  const landmarks = document.querySelectorAll(
    '[role], main, footer, header, aside, section, article, nav'
  );

  const hasLandmarks = landmarks.length > 0;

  return {
    id: 'landmarks',
    name: 'check_landmarks',
    status: hasLandmarks ? 'pass' : 'fail',
    message: hasLandmarks
      ? `${landmarks.length} ARIA landmarks found`
      : 'No ARIA landmarks found',
    link: 'https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/',
    description: 'Using Landmarks',
  };
}
