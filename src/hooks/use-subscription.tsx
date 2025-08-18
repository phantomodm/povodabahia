
'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './use-auth';

type SubscriptionState = {
  subscriptionTier: 'free' | 'premium' | 'vendor' | null;
  loading: boolean;
};

const SubscriptionContext = createContext<SubscriptionState | undefined>(undefined);

export const SubscriptionProvider = ({ children }: { children: ReactNode }) => {
  const { profile, loading: authLoading } = useAuth();
  const [subscriptionTier, setSubscriptionTier] = useState<'free' | 'premium' | 'vendor' | null>(null);

  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (profile) {
      setSubscriptionTier(profile.subscriptionTier || 'free');
    } else {
      setSubscriptionTier('free'); // Default to free if no profile/user
    }
  }, [profile, authLoading]);

  const value = { subscriptionTier, loading: authLoading };

  return (
    <SubscriptionContext.Provider value={value}>
      {children}
    </SubscriptionContext.Provider>
  );
};

export const useSubscription = () => {
  const context = useContext(SubscriptionContext);
  if (context === undefined) {
    throw new Error('useSubscription must be used within a SubscriptionProvider');
  }
  return context;
};
