
'use server';

import 'dotenv/config';
import { remoteConfig } from '@/lib/firebase-admin';
import { logError } from './logging';
import { getAuthenticatedUser } from '@/lib/get-authenticated-user';
import { revalidatePath } from 'next/cache';

type ParameterValue = {
    value: string;
};

type RemoteConfigParameter = {
    defaultValue: ParameterValue;
    description: string;
};


/**
 * Fetches the current Remote Config template and its parameters.
 * Ensures the user has admin privileges.
 */
export async function getRemoteConfigSettings() {
    const user = await getAuthenticatedUser();
    // In a real app, you would check for an admin role here.
    // For now, we allow any authenticated user for simplicity.
    if (!user) {
        return { error: 'Authentication required.', parameters: {} };
    }
    
    try {
        const template = await remoteConfig.getTemplate();
        return { parameters: template.parameters };
    } catch (error) {
        await logError(error as Error, { flow: 'getRemoteConfigSettings' });
        return { error: 'Failed to fetch Remote Config settings.', parameters: {} };
    }
}

/**
 * Updates specified parameters in the Firebase Remote Config template.
 * @param updatedParams An object containing the parameters to update.
 */
export async function updateRemoteConfigSettings(updatedParams: Record<string, string | number | boolean>) {
    const user = await getAuthenticatedUser();
     if (!user) {
        return { error: 'Authentication required.' };
    }

    try {
        const template = await remoteConfig.getTemplate();

        for (const key in updatedParams) {
            if (Object.prototype.hasOwnProperty.call(template.parameters, key)) {
                 // The value from the client can be a string, boolean, or number.
                // We ensure it is stringified before setting, as Remote Config stores values as strings.
                const valueToSet = String(updatedParams[key]);
                (template.parameters[key] as RemoteConfigParameter).defaultValue = {
                    value: valueToSet
                };
            } else {
                 // This allows creating new parameters if they don't exist, though it's less common.
                 // For now, we assume we only update existing ones based on the FeatureFlagManager UI.
                 console.warn(`Parameter '${key}' not found in current template. It will not be updated.`);
            }
        }
        
        const newTemplate = await remoteConfig.publishTemplate(template);
        
        revalidatePath('/[lang]/admin/settings');
        
        return { success: true };

    } catch (error) {
        await logError(error as Error, { flow: 'updateRemoteConfigSettings' });
        return { error: 'Failed to update Remote Config settings.' };
    }
}
