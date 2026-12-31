import { ApiGen_Requests_FeatureFlag } from '@/models/api/generated/ApiGen_Requests_FeatureFlag';

/**
 * Evaluated feature values used by the frontend
 */
export interface FeatureFlags {
  items: ApiGen_Requests_FeatureFlag[];
}

/**
 * The evaluated feature flags for the frontend.
 */
export const defaultFeatureFlags: FeatureFlags = {
  items: [],
};

/**
 * Feature IDs used by frontend components.
 *
 * Values must match the feature IDs configured in the backend.
 */
export const FeatureNames = {
  Notifications: 'Notifications',
  PmbcUpdate: 'PmbcUpdate',
} as const;
