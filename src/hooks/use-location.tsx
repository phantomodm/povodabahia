'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

type LocationState = {
  radius: number;
  setRadius: (radius: number) => void;
};

const LocationContext = createContext<LocationState | undefined>(undefined);

export const LocationProvider = ({ children }: { children: ReactNode }) => {
  const [radius, setRadius] = useState(10);

  const value = {
    radius,
    setRadius,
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
