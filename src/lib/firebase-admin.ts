import admin from 'firebase-admin';

// This file is intentionally left without initialization logic.
// Firebase Admin will be initialized on-demand in each server action
// that requires it to ensure robust authentication in all server-side contexts.

const
  db = admin.firestore(),
  auth = admin.auth();

export { db, auth };
