
'use client';

import { getDictionary } from '@/lib/get-dictionary';
import AccessDenied from './AccessDenied';
import { Locale } from '@/i18n-config';
import { ComponentType, useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { Skeleton } from './ui/skeleton';
import { getUserProfile } from '@/app/actions/users';

// Define the props that the wrapped component will receive
type WrappedComponentProps = {
    dictionary: Awaited<ReturnType<typeof getDictionary>>;
    lang: Locale;
    [key: string]: any;
};

// Define the options for the HOC
type WithAuthOptions = {
    requiredRole?: 'admin' | 'vendor';
};

/**
 * A Higher-Order Component to protect routes based on authentication status and user roles.
 */
const withAuth = <P extends object>(
  WrappedComponent: ComponentType<P>,
  options?: WithAuthOptions
) => {
  const WithAuthComponent = (props: Omit<P, keyof WrappedComponentProps>) => {
    // Hacky way to get lang from props if it exists. In a real app this might be context based.
    const lang = (props as any).params?.lang || 'pt';
    const { user, loading } = useAuth();
    const [dictionary, setDictionary] = useState<Awaited<ReturnType<typeof getDictionary>> | null>(null);
    const [hasPermission, setHasPermission] = useState<boolean | null>(null);

    useEffect(() => {
        const checkPermission = async () => {
            if (loading) return;

            if (!user) {
                setHasPermission(false);
                return;
            }

            if (options?.requiredRole) {
                const profile = await getUserProfile(user.uid);
                const userRoles = profile?.roles || [];
                if (userRoles.includes(options.requiredRole)) {
                    setHasPermission(true);
                } else {
                    setHasPermission(false);
                }
            } else {
                // If no role is required, just being logged in is enough
                setHasPermission(true);
            }
        };

        checkPermission();
    }, [user, loading]);
    
    useEffect(() => {
        const fetchDictionary = async () => {
            const dict = await getDictionary(lang);
            setDictionary(dict);
        };
        fetchDictionary();
    }, [lang]);

    if (loading || hasPermission === null || !dictionary) {
        return (
             <div className="flex flex-col min-h-screen">
                <header className="p-4 border-b">
                    <Skeleton className="h-10 w-full" />
                </header>
                <main className="flex-1 p-4">
                    <Skeleton className="h-[calc(100vh-150px)] w-full" />
                </main>
            </div>
        );
    }

    if (!hasPermission) {
      return <AccessDenied dictionary={dictionary.errors} />;
    }

    // Pass the required props to the wrapped component
    const componentProps = { ...props, dictionary, lang } as P;

    return <WrappedComponent {...componentProps} />;
  };
  
  WithAuthComponent.displayName = `withAuth(${(WrappedComponent.displayName || WrappedComponent.name || 'Component')})`;
  
  return WithAuthComponent;
};

export default withAuth;
