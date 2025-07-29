
import { headers } from 'next/headers';
import admin from 'firebase-admin';
import { db } from './firebase-admin';

/**
 * Gets the currently authenticated user from a server component or action
 * by verifying the ID token from the request headers.
 * @returns The decoded user token or null if not authenticated.
 */
export async function getAuthenticatedUser() {
  const authorization = headers().get('Authorization');
  if (authorization?.startsWith('Bearer ')) {
    const idToken = authorization.split('Bearer ')[1];
    try {
      const decodedToken = await admin.auth().verifyIdToken(idToken);
      return decodedToken;
    } catch (error) {
      console.error('Error verifying auth token:', error);
      return null;
    }
  }
  return null;
}
