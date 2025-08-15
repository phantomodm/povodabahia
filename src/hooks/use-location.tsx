
'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import getHaversineDistance from '@/lib/haversine-distance';
import { useGeolocation } from './use-geolocation';
import { useAuth } from './use-auth';
import { logUserLocation } from '@/app/actions/tracking';
import Geohash from 'latlon-geohash';

// Define known city coordinates
const CITIES = {
  ILHEUS: { name: 'Ilhéus', latitude: -14.795, longitude: -39.05 },
  SALVADOR: { name: 'Salvador', latitude: -12.9777, longitude: -38.5016 },
};
const MAX_DISTANCE_FOR_DETECTION = 50; // in km

type UserMode = 'auto' | 'local' | 'tourist';

type LocationState = {
  city: string;
  isLocal: boolean | null;
  displayMode: 'local' | 'tourist';
  setUserMode: (mode: 'local' | 'tourist') => void;
  loading: boolean;
  geohash: string | null;
  setLocation: (location: string) => void;
};

const LocationContext = createContext<LocationState | undefined>(undefined);

export const LocationProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const { location: coords, error: geoError } = useGeolocation();
  const [city, setCityState] = useState('Ilhéus'); // Default to Ilhéus
  const [isLocal, setIsLocal] = useState<boolean | null>(null);
  const [geohash, setGeohash] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [userMode, _setUserMode] = useState<UserMode>('auto');

  // Load userMode from localStorage
  useEffect(() => {
    const savedMode = localStorage.getItem('povo_user_mode') as UserMode | null;
    if (savedMode && (savedMode === 'local' || savedMode === 'tourist')) {
      _setUserMode(savedMode);
    }
  }, []);

  const setUserMode = (mode: 'local' | 'tourist') => {
    localStorage.setItem('povo_user_mode', mode);
    _setUserMode(mode);
  };
  
  const setLocation = (location: string) => {
    setCityState(location);
    // In a real app you might want to reverse geocode this to lat/lng
  }

  useEffect(() => {
    setLoading(true);
    let currentCoords = coords;
    
    // Fallback for development or when geolocation is blocked
    if (!currentCoords && geoError) {
        currentCoords = CITIES.ILHEUS; // Default to Ilheus for demonstration
    }

    if (currentCoords) {
      const distanceToIlheus = getHaversineDistance(CITIES.ILHEUS, currentCoords);
      const distanceToSalvador = getHaversineDistance(CITIES.SALVADOR, currentCoords);
      
      const determinedCity = distanceToIlheus < distanceToSalvador ? CITIES.ILHEUS : CITIES.SALVADOR;
      setCityState(determinedCity.name);
      
      const isConsideredLocal = Math.min(distanceToIlheus, distanceToSalvador) < MAX_DISTANCE_FOR_DETECTION;
      setIsLocal(isConsideredLocal);
      
      const newGeohash = Geohash.encode(currentCoords.latitude, currentCoords.longitude, 7);
      setGeohash(newGeohash);
      
      // Log user location for Caminhos Conectados feature
      if (user) {
          logUserLocation(user.uid, currentCoords.latitude, currentCoords.longitude);
      }

    } else {
       // If no coords and no error yet, we are still waiting
       // But if there's an error and still no coords, we default
       if(geoError) {
           setCityState(CITIES.ILHEUS.name);
           setIsLocal(true);
           setGeohash(Geohash.encode(CITIES.ILHEUS.latitude, CITIES.ILHEUS.longitude, 7));
       }
    }
    setLoading(false);
  }, [coords, geoError, user]);

  const displayMode = userMode === 'auto' ? (isLocal ? 'local' : 'tourist') : userMode;

  const value = {
    city,
    isLocal,
    loading,
    geohash,
    displayMode,
    setUserMode,
    setLocation,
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
