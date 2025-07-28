
import { getDictionary } from '@/lib/get-dictionary';
import AccessDenied from './AccessDenied';
import { Locale } from '@/i18n-config';

type PageProps = {
    params: { lang: Locale };
    [key: string]: any;
}

const withAuth = <P extends PageProps>(
  WrappedComponent: React.ComponentType<P & { dictionary: Awaited<ReturnType<typeof getDictionary>> }>
) => {
  const WithAuthComponent = async (props: P) => {
    const isDevelopment = process.env.NEXT_PUBLIC_APP_MODE === 'development';
    
    // In a real app, you'd have a proper hook to get user roles and check permissions.
    // For now, we simulate this with the environment variable.
    const hasPermission = isDevelopment;
    
    const dictionary = await getDictionary(props.params.lang);

    if (!hasPermission) {
      return <AccessDenied dictionary={dictionary.errors} />;
    }

    return <WrappedComponent {...props} dictionary={dictionary} />;
  };
  
  WithAuthComponent.displayName = `withAuth(${(WrappedComponent.displayName || WrappedComponent.name || 'Component')})`;
  
  return WithAuthComponent;
};

export default withAuth;