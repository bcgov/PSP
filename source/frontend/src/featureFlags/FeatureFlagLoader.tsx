import { useEffect } from 'react';

import useApiFeatureFlag from '@/hooks/pims-api/useApiFeatureFlag';
import { useKeycloakWrapper } from '@/hooks/useKeycloakWrapper';
import { useApiRequestWrapper } from '@/hooks/util/useApiRequestWrapper';
import { useAppSelector } from '@/store/hooks';
import { useAxiosErrorHandlerWithAuthorization } from '@/utils';

import { useFeatureFlags } from './context/FeatureFlagContext';
import { defaultFeatureFlags } from './featureFlags';

export const FeatureFlagLoader = () => {
  const { setFlags } = useFeatureFlags();
  const { getAllFeatureFlagApi } = useApiFeatureFlag();

  const keycloak = useKeycloakWrapper();
  const jwt = useAppSelector(state => state.jwt);

  const isAuthenticated = keycloak?.obj?.authenticated;
  const canLoadFlags = isAuthenticated && !!jwt;

  const getAllFeatureFlag = useApiRequestWrapper({
    requestFunction: getAllFeatureFlagApi,
    requestName: 'getAllFeatureFlag',
    onError: useAxiosErrorHandlerWithAuthorization('Failed to load feature flags'),
  });

  const getAllFeatureFlagFunc = getAllFeatureFlag.execute;

  useEffect(() => {
    let active = true;

    if (!canLoadFlags) {
      setFlags(defaultFeatureFlags);

      return () => {
        active = false;
      };
    }

    const loadFeatureFlags = async () => {
      try {
        const featureFlags = await getAllFeatureFlagFunc();

        if (!active || featureFlags === undefined) {
          return;
        }

        setFlags({
          items: featureFlags,
        });
      } catch (error) {
        if (active) {
          setFlags(defaultFeatureFlags);
          console.error('Failed to load feature flags', error);
        }
      }
    };

    void loadFeatureFlags();

    return () => {
      active = false;
    };
  }, [canLoadFlags, getAllFeatureFlagFunc, setFlags]);
  return null;
};
