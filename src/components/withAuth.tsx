'use client';

import { getDictionary } from '@/lib/get-dictionary';
import AccessDenied from './AccessDenied';
import { Locale } from '@/i18n-config';
import { ComponentType, useEffect, useState } from 'react';

type PageProps = {
    params: { lang: Locale };
    [key: string]: any;
}

const withAuth = <P extends object>(
  WrappedComponent: ComponentType<P>
) => {
  const WithAuthComponent = (props: P & { params: { lang: Locale }}) => {
    const { params, ...rest } = props;
    const [dictionary, setDictionary] = useState<Awaited<ReturnType<typeof getDictionary>> | null>(null);

    useEffect(() => {
        getDictionary(params.lang).then(setDictionary);
    }, [params.lang]);

    const isDevelopment = process.env.NEXT_PUBLIC_APP_MODE === 'development';
    const hasPermission = isDevelopment;

    if (!dictionary) {
      return <div>Loading...</div>; // Or a proper loading state
    }

    if (!hasPermission) {
      return <AccessDenied dictionary={dictionary.errors} />;
    }

    const componentProps = { ...rest, dictionary } as P & { dictionary: Awaited<ReturnType<typeof getDictionary>> };

    return <WrappedComponent {...componentProps} />;
  };
  
  WithAuthComponent.displayName = `withAuth(${(WrappedComponent.displayName || WrappedComponent.name || 'Component')})`;
  
  return WithAuthComponent;
};

export default withAuth;
