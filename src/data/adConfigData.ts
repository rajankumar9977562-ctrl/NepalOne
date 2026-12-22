export type AdPlacementId =
  | 'HOME_BOTTOM_BANNER'
  | 'LIBRARY_LIST_FOOTER'
  | 'QUIZ_ANSWER'
  | 'MOCK_TEST_TIMER'
  | 'NAVIGATION_BAR'
  | 'LESSON_CONTENT';

export interface AdPlacementRule {
  id: AdPlacementId;
  label: string;
  allowed: boolean;
}

export interface AdManagementConfig {
  providerKey: string;
  adsEnabled: boolean;
  testAdsOnly: boolean;
  consentRequired: boolean;
  consentGranted: boolean;
  childSafeMode: boolean;
  maxBannersPerSession: number;
  revenueStatus: 'No active ad provider · Zero revenue';
  enabledPlacements: AdPlacementId[];
}

export const adPlacementRules: AdPlacementRule[] = [
  { id: 'HOME_BOTTOM_BANNER', label: 'Home Bottom Banner (Non-disruptive)', allowed: true },
  { id: 'LIBRARY_LIST_FOOTER', label: 'Library List Footer (Non-disruptive)', allowed: true },
  { id: 'QUIZ_ANSWER', label: 'Quiz Answers (Forbidden)', allowed: false },
  { id: 'MOCK_TEST_TIMER', label: 'Mock Test Timer (Forbidden)', allowed: false },
  { id: 'NAVIGATION_BAR', label: 'Navigation Controls (Forbidden)', allowed: false },
  { id: 'LESSON_CONTENT', label: 'Lesson Content (Forbidden)', allowed: false },
];

export const defaultAdManagementConfig: AdManagementConfig = {
  providerKey: 'NONE_CONFIGURED',
  adsEnabled: false,
  testAdsOnly: true,
  consentRequired: true,
  consentGranted: false,
  childSafeMode: true,
  maxBannersPerSession: 2,
  revenueStatus: 'No active ad provider · Zero revenue',
  enabledPlacements: ['HOME_BOTTOM_BANNER', 'LIBRARY_LIST_FOOTER'],
};

export function canRenderAdSlot(
  config: AdManagementConfig,
  placement: AdPlacementId,
  isDevBuild = true
): boolean {
  const rule = adPlacementRules.find((r) => r.id === placement);
  if (!rule || !rule.allowed) return false;
  if (!config.adsEnabled) return false;
  if (!isDevBuild && config.testAdsOnly) return false;
  if (config.consentRequired && !config.consentGranted) return false;
  return config.enabledPlacements.includes(placement);
}
