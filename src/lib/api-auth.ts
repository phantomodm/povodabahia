
'use server';

import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { accessSecret } from './secrets';

/**
 * Higher-order function to protect an API route with an API key.
 * @param handler The API route handler function to protect.
 * @returns A new handler function that includes the authentication check.
 */
export function withApiKey(handler: (req: Request, params?: any) => Promise<NextResponse>) {
  return async (req: Request, params?: any) => {
    try {
      const authorization = headers().get('Authorization');
      if (!authorization || !authorization.startsWith('Bearer ')) {
        return NextResponse.json({ error: 'Unauthorized: Missing API Key' }, { status: 401 });
      }
      
      const providedKey = authorization.split('Bearer ')[1];
      const storedKey = await accessSecret(process.env.DASHBOARD_API_KEY_NAME || 'DASHBOARD_API_KEY');

      if (providedKey !== storedKey) {
        return NextResponse.json({ error: 'Unauthorized: Invalid API Key' }, { status: 403 });
      }

      // If key is valid, proceed to the original handler
      return handler(req, params);

    } catch (error) {
        console.error("API Authentication error:", error);
        return NextResponse.json({ error: 'Internal Server Error during authentication' }, { status: 500 });
    }
  };
}
