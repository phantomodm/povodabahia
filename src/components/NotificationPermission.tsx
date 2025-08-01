"use client";

import { useEffect } from 'react';
import { messaging } from '@/lib/firebase';
import { getToken } from 'firebase/messaging';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { doc, setDoc } from 'firebase/firestore';

export function NotificationPermission() {
  const { user } = useAuth();

  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator && user) {
      const requestPermission = async () => {
        try {
          const permission = await Notification.requestPermission();
          if (permission === 'granted' && messaging) {
            const currentToken = await getToken(messaging, { vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY });
            if (currentToken) {
              // Save the token to the user's document in Firestore
              const userRef = doc(db, 'users', user.uid);
              await setDoc(userRef, { fcmToken: currentToken }, { merge: true });
            } else {
              console.log('No registration token available. Request permission to generate one.');
            }
          }
        } catch (error) {
          console.error('An error occurred while retrieving token. ', error);
        }
      };

      requestPermission();
    }
  }, [user]);

  // This is a background component, it doesn't render anything
  return null;
}
