
'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './use-auth';
import { getUserProfile } from '@/app/actions/users';

type SubscriptionState = {
  subscriptionTier: 'free' | 'premium' | 'vendor' | null;
  loading: boolean;
};

const SubscriptionContext = createContext<SubscriptionState | undefined>(undefined);

export const SubscriptionProvider = ({ children }: { children: ReactNode }) => {
  const { user, loading: authLoading } = useAuth();
  const [subscriptionTier, setSubscriptionTier] = useState<'free' | 'premium' | 'vendor' | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkSubscription = async () => {
      if (user) {
        setLoading(true);
        const profile = await getUserProfile(user.uid);
        setSubscriptionTier(profile?.subscriptionTier || 'free');
        setLoading(false);
      } else {
        setSubscriptionTier(null);
        setLoading(false);
      }
    };

    if (!authLoading) {
      checkSubscription();
    }
  }, [user, authLoading]);

  const value = { subscriptionTier, loading };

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
