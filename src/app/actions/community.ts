
"use server";

import { db } from '@/lib/firebase-admin';
import { logError } from './logging';
import { remoteConfig } from '@/lib/firebase-admin';
import { getBoolean } from 'firebase/remote-config';

/**
 * Fetches community events. Uses hardcoded data if dev mode is enabled.
 * @returns An array of event objects.
 */
export async function getCommunityEvents() {
    try {
        const template = await remoteConfig.getTemplate();
        const devModeParam = template.parameters.dev_mode_enabled;
        const isDevMode = devModeParam?.defaultValue?.value === 'true';

        if (isDevMode) {
            console.log("DEV MODE: Returning hardcoded community events.");
            return [
                { id: "1", title: "Samba de Roda no Pelourinho", date: "25 de Julho, 2024", location: "Largo do Pelourinho", image: "https://placehold.co/600x400", hint: "samba music brazil" },
                { id: "2", title: "Feira de Artesanato da Barra", date: "27 de Julho, 2024", location: "Farol da Barra", image: "https://placehold.co/600x400", hint: "craft fair" },
                { id: "3", title: "Aula de Capoeira na Praia", date: "28 de Julho, 2024", location: "Porto da Barra", image: "https://placehold.co/600x400", hint: "capoeira beach" },
                { id: "4", title: "Show de Olodum", date: "30 de Julho, 2024", location: "Praça Tereza Batista", image: "https://placehold.co/600x400", hint: "brazilian drums" },
            ];
        }
        
        const eventsSnapshot = await db.collection('events').orderBy('date', 'asc').get();
        if (eventsSnapshot.empty) {
            return [];
        }
        return eventsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        await logError(error as Error, { flow: 'getCommunityEvents' });
        return [];
    }
}
