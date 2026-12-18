import { createContext, PropsWithChildren, useContext, useState } from 'react';

import { defaultFeatureFlags, FeatureFlags } from '@/featureFlags/featureFlags';

export interface IFeatureFlagState {
  flags: FeatureFlags;
  setFlags: (flags: FeatureFlags) => void;
}

export const FeatureFlagContext = createContext<IFeatureFlagState | undefined>(undefined);

export const FeatureFlagContextProvider = ({ children }: PropsWithChildren) => {
  const [flags, setFlags] = useState<FeatureFlags>(defaultFeatureFlags);

  return (
    <FeatureFlagContext.Provider value={{ flags, setFlags }}>
      {children}
    </FeatureFlagContext.Provider>
  );
};

export const useFeatureFlags = () => {
  const context = useContext(FeatureFlagContext);
  if (context === undefined) {
    throw new Error('useFeatureFlags must be used within a FeatureFlagContextProvider.');
  }

  return context;
};
