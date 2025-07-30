
'use client';

import { useState, useEffect } from 'react';

type Geolocation = {
  latitude: number;
  longitude: number;
};

type GeolocationState = {
  location: Geolocation | null;
  error: string | null;
};

export function useGeolocation(): GeolocationState {
  const [state, setState] = useState<GeolocationState>({
    location: null,
    error: null,
  });

  useEffect(() => {
    if (!navigator.geolocation) {
      setState({ location: null, error: 'Geolocation is not supported by your browser.' });
      return;
    }

    const onSuccess = (position: GeolocationPosition) => {
      setState({
        location: {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        },
        error: null,
      });
    };

    const onError = (error: GeolocationPositionError) => {
      setState({ location: null, error: error.message });
    };

    navigator.geolocation.getCurrentPosition(onSuccess, onError, {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 1000 * 60 * 5 // 5 minutes
    });

  }, []);

  return state;
}
