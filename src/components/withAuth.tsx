'use client';

import { getDictionary } from '@/lib/get-dictionary';
import AccessDenied from './AccessDenied';
import { Locale } from '@/i18n-config';
import { ComponentType, useEffect, useState } from 'react';

// Define the props that the wrapped component will receive
type WrappedComponentProps = {
    dictionary: Awaited<ReturnType<typeof getDictionary>>;
    lang: Locale;
    [key: string]: any;
};

// Define the props that the HOC receives from its parent
type HOCProps = {
    dictionary: Awaited<ReturnType<typeof getDictionary>>;
    lang: Locale;
    children?: React.ReactNode;
};

const withAuth = <P extends object>(
  WrappedComponent: ComponentType<P & WrappedComponentProps>
) => {
  const WithAuthComponent = (props: P & HOCProps) => {
    const { dictionary, lang, ...rest } = props;

    // In a real app, you would have logic here to check for an authenticated user session
    // For this prototype, we use an environment variable to simulate access control
    const isDevelopment = process.env.NEXT_PUBLIC_APP_MODE === 'development';
    const hasPermission = isDevelopment;

    if (!dictionary) {
      return <div>Loading...</div>; // Or a proper loading state
    }

    if (!hasPermission) {
      return <AccessDenied dictionary={dictionary.errors} />;
    }

    // Pass the required props to the wrapped component
    const componentProps = { ...rest, dictionary, lang } as P & WrappedComponentProps;

    return <WrappedComponent {...componentProps} />;
  };
  
  WithAuthComponent.displayName = `withAuth(${(WrappedComponent.displayName || WrappedComponent.name || 'Component')})`;
  
  return WithAuthComponent;
};

export default withAuth;
