
'use server';

import 'dotenv/config';
import admin from 'firebase-admin';
import { getApps } from 'firebase-admin/app';
import { logError } from './logging';

if (!getApps().length) {
  const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (serviceAccount) {
    admin.initializeApp({
      credential: admin.credential.cert(JSON.parse(serviceAccount)),
    });
  } else {
    admin.initializeApp();
  }
}
const db = admin.firestore();


// A simple text search simulation. In a production app, use a dedicated search service like Algolia or Elasticsearch.
const performSearch = async (collection: string, searchField: string, query: string) => {
  if (!query) return [];
  const snapshot = await db
    .collection(collection)
    .where(searchField, '>=', query)
    .where(searchField, '<=', query + '\uf8ff')
    .limit(5)
    .get();

  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

export async function appSearch(query: string) {
  if (!query.trim()) {
    return [];
  }
  const normalizedQuery = query.trim();

  try {
    const [products, reports] = await Promise.all([
      performSearch('products', 'name', normalizedQuery),
      performSearch('reports', 'title', normalizedQuery),
      // In the future, we can add more searches here:
      // performSearch('services', 'name', normalizedQuery),
      // performSearch('questions', 'title', normalizedQuery),
    ]);

    const results = [
      ...products.map((p: any) => ({ ...p, type: 'product' })),
      ...reports.map((r: any) => ({ ...r, type: 'report' })),
    ];
    
    // Sort results to ensure a consistent order if needed, or just combine them
    return results;

  } catch (error) {
    await logError(error as Error, { flow: 'appSearch', query: normalizedQuery });
    return [];
  }
}
