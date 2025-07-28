'use client';

import { getDictionary } from '@/lib/get-dictionary';
import AccessDenied from './AccessDenied';
import { Locale } from '@/i18n-config';
import { ComponentType, useEffect, useState } from 'react';

type PageProps = {
    params: { lang: Locale };
    [key: string]: any;
}

// The HOC now accepts the dictionary as a prop
const withAuth = <P extends PageProps>(
  WrappedComponent: ComponentType<P>
) => {
  const WithAuthComponent = (props: P & { dictionary: Awaited<ReturnType<typeof getDictionary>> }) => {
    const isDevelopment = process.env.NEXT_PUBLIC_APP_MODE === 'development';
    const hasPermission = isDevelopment;
    
    // The dictionary is now passed directly as a prop, no fetching needed here.
    const { dictionary } = props;

    if (!dictionary) {
      return <div>Loading...</div>; // Or a proper loading state
    }

    if (!hasPermission) {
      return <AccessDenied dictionary={dictionary.errors} />;
    }

    return <WrappedComponent {...props} />;
  };
  
  WithAuthComponent.displayName = `withAuth(${(WrappedComponent.displayName || WrappedComponent.name || 'Component')})`;
  
  return WithAuthComponent;
};

export default withAuth;
