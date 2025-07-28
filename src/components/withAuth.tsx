'use client';

import { getDictionary } from '@/lib/get-dictionary';
import AccessDenied from './AccessDenied';
import { Locale } from '@/i18n-config';
import { useEffect, useState } from 'react';

type PageProps = {
    params: { lang: Locale };
    [key: string]: any;
}

const withAuth = <P extends PageProps>(
  WrappedComponent: React.ComponentType<P & { dictionary: Awaited<ReturnType<typeof getDictionary>> }>
) => {
  const WithAuthComponent = (props: P) => {
    const isDevelopment = process.env.NEXT_PUBLIC_APP_MODE === 'development';
    const hasPermission = isDevelopment;
    const [dictionary, setDictionary] = useState<Awaited<ReturnType<typeof getDictionary>> | null>(null);

    useEffect(() => {
      const fetchDictionary = async () => {
        const dict = await getDictionary(props.params.lang);
        setDictionary(dict);
      };
      fetchDictionary();
    }, [props.params.lang]);

    if (!dictionary) {
      return <div>Loading...</div>; // Or a proper loading state
    }

    if (!hasPermission) {
      return <AccessDenied dictionary={dictionary.errors} />;
    }

    return <WrappedComponent {...props} dictionary={dictionary} />;
  };
  
  WithAuthComponent.displayName = `withAuth(${(WrappedComponent.displayName || WrappedComponent.name || 'Component')})`;
  
  return WithAuthComponent;
};

export default withAuth;
