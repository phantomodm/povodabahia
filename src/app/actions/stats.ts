
"use server";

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


// In a real app with a large user base, this would be slow.
// A better approach would be to use a dedicated counter document that is
// incremented with a Cloud Function trigger on user creation.
async function getTotalUsers() {
  try {
    const userRecords = await admin.auth().listUsers();
    return userRecords.users.length;
  } catch (error) {
    await logError(error as Error, { flow: 'getTotalUsers' });
    return 0;
  }
}

async function getTotalDocuments(collectionName: string) {
    try {
        const snapshot = await db.collection(collectionName).get();
        return snapshot.size;
    } catch (error) {
        await logError(error as Error, { flow: 'getTotalDocuments', collectionName });
        return 0;
    }
}

async function getPromotionStats() {
    try {
        const snapshot = await db.collection("promotions").where("status", "==", "active").get();
        if (snapshot.empty) {
            return {
                activeCampaigns: 0,
                totalDailyBudget: 0,
            }
        }

        const totalDailyBudget = snapshot.docs.reduce((sum, doc) => {
            return sum + (doc.data().dailyBudget || 0);
        }, 0);
        
        return {
            activeCampaigns: snapshot.size,
            totalDailyBudget,
        };

    } catch (error) {
        await logError(error as Error, { flow: 'getPromotionStats' });
        return {
            activeCampaigns: 0,
            totalDailyBudget: 0,
        }
    }
}


export async function getAppStatistics() {
    const [
        totalUsers,
        totalProducts,
        totalReports,
        totalQuestions,
        promotionStats
    ] = await Promise.all([
        getTotalUsers(),
        getTotalDocuments("products"),
        getTotalDocuments("reports"),
        getTotalDocuments("questions"),
        getPromotionStats()
    ]);

    return {
        totalUsers,
        totalProducts,
        totalReports,
        totalQuestions,
        ...promotionStats
    }
}
