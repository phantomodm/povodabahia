
'use server';

import { SecretManagerServiceClient } from '@google-cloud/secret-manager';
import { logError } from '@/app/actions/logging';

let client: SecretManagerServiceClient | undefined;
const secretCache = new Map<string, string>();

async function getClient(): Promise<SecretManagerServiceClient> {
  if (!client) {
    client = new SecretManagerServiceClient();
  }
  return client;
}

/**
 * Accesses the value of a secret from Google Cloud Secret Manager.
 * It uses an in-memory cache to avoid repeated calls for the same secret.
 * @param secretName The name of the secret to access (e.g., 'MY_API_KEY').
 * @returns The secret value as a string, or throws an error if not found.
 */
export async function accessSecret(secretName: string): Promise<string> {
  if (!secretName) {
    throw new Error('Secret name must be provided.');
  }

  // Return from cache if available
  if (secretCache.has(secretName)) {
    return secretCache.get(secretName)!;
  }

  const projectId = process.env.GCLOUD_PROJECT;
  if (!projectId) {
    throw new Error('GCLOUD_PROJECT environment variable is not set.');
  }

  const name = `projects/${projectId}/secrets/${secretName}/versions/latest`;

  try {
    const secretClient = await getClient();
    const [version] = await secretClient.accessSecretVersion({ name });
    
    const payload = version.payload?.data?.toString();
    if (!payload) {
      throw new Error(`Secret ${secretName} has no payload.`);
    }

    // Cache the secret
    secretCache.set(secretName, payload);
    return payload;

  } catch (error) {
    console.error(`Failed to access secret: ${secretName}`, error);
    await logError(error as Error, {
      flow: 'accessSecret',
      secretName,
      message: `Failed to access secret. Ensure the secret exists in Secret Manager and the service account has the 'Secret Manager Secret Accessor' role.`
    });
    // Re-throw to ensure the calling function knows about the failure
    throw new Error(`Could not access secret: ${secretName}`);
  }
}
