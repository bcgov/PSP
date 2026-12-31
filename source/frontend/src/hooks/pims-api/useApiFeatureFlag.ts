import { useMemo } from 'react';

import { ApiGen_Requests_FeatureFlag } from '@/models/api/generated/ApiGen_Requests_FeatureFlag';

import useAxiosApi from './useApi';

/**
 * Custom hook to fetch feature flags from the API.
 * @returns The feature flags as an ApiGen_Requests_FeatureFlag[] object.
 */
const useApiFeatureFlag = () => {
  const api = useAxiosApi();

  return useMemo(
    () => ({
      getAllFeatureFlagApi: () =>
        api.get<ApiGen_Requests_FeatureFlag[]>(`/Tools/configuration/features/all`),
    }),
    [api],
  );
};

export default useApiFeatureFlag;
