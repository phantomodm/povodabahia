
"use server";

import 'dotenv/config';
import admin from 'firebase-admin';
import { getApps } from 'firebase-admin/app';
import { logError } from './logging';
import { remoteConfig } from '@/lib/firebase';
import { getBoolean } from 'firebase/remote-config';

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


/**
 * Fetches service providers (both individual workers and companies) from Firestore.
 * @returns An object containing lists of companies and individual workers.
 */
export async function getServiceProviders() {
    try {
        const usersSnapshot = await db.collection('users').get();
        if (usersSnapshot.empty) {
            return { providers: [], workers: [] };
        }

        const allUsers = usersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        // Filter for individual workers who have onboarded for services
        const workers = allUsers
            .filter(user => user.services && Array.isArray(user.services) && user.services.length > 0)
            .map(worker => ({
                id: worker.id,
                name: worker.name || "Profissional Anônimo",
                mainService: worker.services[0], // Show their primary service
                rating: worker.averageRating || 0,
                reviews: worker.reviewCount || 0,
                avatar: worker.photos?.[0] || `https://i.pravatar.cc/150?u=${worker.id}`,
                price: "Sob consulta" // Placeholder
            }));

        // Filter for companies (sellers) if the remote config flag is true
        const includeCompanies = getBoolean(remoteConfig!, 'services_include_companies_in_search');
        let providers: any[] = [];
        if (includeCompanies) {
            providers = allUsers
                .filter(user => user.subscriptionTier === 'vendor')
                .map(vendor => ({
                    id: vendor.id,
                    name: vendor.name || "Loja Anônima",
                    // This is a placeholder; a real app would have a category field for companies
                    mainService: "Empresa Verificada", 
                    rating: vendor.averageRating || 0,
                    reviews: vendor.reviewCount || 0,
                    avatar: vendor.photoURL || `https://i.pravatar.cc/150?u=${vendor.id}`,
                    price: "Ver Loja"
                }));
        }

        return { providers, workers };

    } catch (error) {
        await logError(error as Error, { flow: 'getServiceProviders' });
        return { providers: [], workers: [] };
    }
}
