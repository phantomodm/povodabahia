
'use client';

import { useState, useEffect } from 'react';
import { remoteConfig } from '@/lib/firebase';
import { getValue } from 'firebase/remote-config';
import { Value } from '@radix-ui/react-select';

export function useFeatureFlag(key: string): boolean | number | string {
  const [value, setValue] = useState<boolean | number | string>(false);

  useEffect(() => {
    if (remoteConfig) {
      // Set the initial value from the already fetched config
      const remoteValue = getValue(remoteConfig, key);
      if (remoteValue.getSource() === 'remote' || remoteValue.getSource() === 'default') {
          const asNumber = remoteValue.asNumber();
          const asString = remoteValue.asString();
          if (asString === 'true' || asString === 'false') {
              setValue(remoteValue.asBoolean());
          } else if (!isNaN(asNumber) && asString !== '') {
               setValue(asNumber);
          } else {
              setValue(asString);
          }
      }
    }
  }, [key]);

  return value;
}
