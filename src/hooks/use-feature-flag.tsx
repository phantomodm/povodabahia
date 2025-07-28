'use client';

import { useState, useEffect } from 'react';
import { remoteConfig, getBoolean } from '@/lib/firebase';

export function useFeatureFlag(key: string): boolean {
  const [isEnabled, setIsEnabled] = useState(false);

  useEffect(() => {
    if (remoteConfig) {
      // Set the initial value from the already fetched config
      setIsEnabled(getBoolean(remoteConfig, key));
    }
  }, [key]);

  return isEnabled;
}
