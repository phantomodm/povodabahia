
'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useLocation } from './use-location';
import { getServiceProviders } from '@/app/actions/services';

type ServiceProvider = {
  id: string;
  [key: string]: any;
};

type ServicesState = {
  providers: ServiceProvider[];
  loading: boolean;
};

const ServicesContext = createContext<ServicesState | undefined>(undefined);

export const ServicesProvider = ({ children }: { children: ReactNode }) => {
  const [providers, setProviders] = useState<ServiceProvider[]>([]);
  const [loading, setLoading] = useState(true);
  const { location: userLocation, loading: locationLoading } = useLocation();

  useEffect(() => {
    const fetchProviders = async () => {
      if (!userLocation || locationLoading) {
        // Still waiting for location, or no location available
        // We might want to fetch all providers as a fallback
        if(!locationLoading) {
            setLoading(false);
        }
        return;
      }
      
      setLoading(true);
      try {
        const { providers: fetchedProviders } = await getServiceProviders({
          latitude: userLocation.latitude,
          longitude: userLocation.longitude,
        });
        setProviders(fetchedProviders);
      } catch (error) {
        console.error("Failed to fetch service providers:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProviders();
  }, [userLocation, locationLoading]);

  const value = { providers, loading };

  return (
    <ServicesContext.Provider value={value}>
      {children}
    </ServicesContext.Provider>
  );
};

export const useServices = () => {
  const context = useContext(ServicesContext);
  if (context === undefined) {
    throw new Error('useServices must be used within a ServicesProvider');
  }
  return context;
};
