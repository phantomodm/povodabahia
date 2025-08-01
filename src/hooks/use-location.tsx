
'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import getHaversineDistance from '@/lib/haversine-distance';
import { useGeolocation } from './use-geolocation';
import { useAuth } from './use-auth';
import { logUserLocation } from '@/app/actions/tracking';

// Define known city coordinates
const CITIES = {
  ILHEUS: { name: 'Ilhéus', latitude: -14.795, longitude: -39.05 },
  SALVADOR: { name: 'Salvador', latitude: -12.9777, longitude: -38.5016 },
};
const MAX_DISTANCE_FOR_DETECTION = 50; // in km

type LocationState = {
  city: string;
  isLocal: boolean | null;
  setLocation: (city: string) => void;
  loading: boolean;
};

const LocationContext = createContext<LocationState | undefined>(undefined);

export const LocationProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const { location: coords, error: geoError } = useGeolocation();
  const [city, setCityState] = useState('Ilhéus'); // Default to Ilhéus
  const [isLocal, setIsLocal] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  const setLocation = (newLocation: string) => {
    setCityState(newLocation.split(',')[0].trim()); // Just take the city part for now
  }

  useEffect(() => {
    setLoading(true);
    if (coords) {
      const distanceToIlheus = getHaversineDistance(CITIES.ILHEUS, coords);
      const distanceToSalvador = getHaversineDistance(CITIES.SALVADOR, coords);

      // Determine the closest city
      if (distanceToIlheus < distanceToSalvador && distanceToIlheus < MAX_DISTANCE_FOR_DETECTION) {
        setCityState(CITIES.ILHEUS.name);
        setIsLocal(true);
      } else if (distanceToSalvador < distanceToIlheus && distanceToSalvador < MAX_DISTANCE_FOR_DETECTION) {
        setCityState(CITIES.SALVADOR.name);
        setIsLocal(true);
      } else {
        // User is a tourist, default to showing content for the closest major city
        setCityState(distanceToIlheus < distanceToSalvador ? CITIES.ILHEUS.name : CITIES.SALVADOR.name);
        setIsLocal(false);
      }
      
      // Log user location for Caminhos Conectados feature
      if (user) {
          logUserLocation(user.uid, coords.latitude, coords.longitude);
      }

    } else if (geoError) {
      // If geolocation fails, default to Ilhéus but allow override.
      setCityState('Ilhéus');
      setIsLocal(true); // Assume local if we can't determine otherwise
    }
    setLoading(false);
  }, [coords, geoError, user]);


  const value = {
    city,
    setLocation,
    isLocal,
    loading
  };

  return (
    <LocationContext.Provider value={value}>
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (context === undefined) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
};
