
'use client';

import { getDictionary } from '@/lib/get-dictionary';
import AccessDenied from './AccessDenied';
import { Locale } from '@/i18n-config';
import { ComponentType, useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { Skeleton } from './ui/skeleton';

// Define the props that the wrapped component will receive
type WrappedComponentProps = {
    dictionary: Awaited<ReturnType<typeof getDictionary>>;
    lang: Locale;
    [key: string]: any;
};

// Define the props that the HOC receives from its parent
type HOCProps = {
    lang: Locale;
    children?: React.ReactNode;
};

/**
 * A Higher-Order Component to protect routes based on a simulated 'seller' role.
 * In a real app, this would check the user's roles/permissions from their profile.
 */
const withAuth = <P extends object>(
  WrappedComponent: ComponentType<P>
) => {
  const WithAuthComponent = (props: Omit<P, keyof WrappedComponentProps> & HOCProps) => {
    const { lang, ...rest } = props;
    const { user, loading } = useAuth();
    const [dictionary, setDictionary] = useState<Awaited<ReturnType<typeof getDictionary>> | null>(null);

    useEffect(() => {
        const fetchDictionary = async () => {
            const dict = await getDictionary(lang);
            setDictionary(dict);
        };
        fetchDictionary();
    }, [lang]);
    
    // In a real app, you would have more complex logic here to check for an authenticated user's role.
    // For this prototype, we'll just check if the user is logged in.
    const hasPermission = !!user;

    if (loading || !dictionary) {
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
    const componentProps = { ...rest, dictionary, lang } as P;

    return <WrappedComponent {...componentProps} />;
  };
  
  WithAuthComponent.displayName = `withAuth(${(WrappedComponent.displayName || WrappedComponent.name || 'Component')})`;
  
  return WithAuthComponent;
};

export default withAuth;
