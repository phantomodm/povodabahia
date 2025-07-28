"use client";

import { useSearchParams } from 'next/navigation';
import AccessDenied from './AccessDenied';
import { Locale } from '@/i18n-config';

const withAuth = <P extends object>(
  WrappedComponent: React.ComponentType<P>
) => {
  const WithAuthComponent = (props: P) => {
    const isDevelopment = process.env.NEXT_PUBLIC_APP_MODE === 'development';
    
    // In a real app, you'd have a proper hook to get user roles and check permissions.
    // For now, we simulate this with the environment variable.
    const hasPermission = isDevelopment;
    const { lang } = props as { params: { lang: Locale } };


    if (!hasPermission) {
      return <AccessDenied lang={lang} />;
    }

    return <WrappedComponent {...props} />;
  };
  return WithAuthComponent;
};

export default withAuth;
