'use client';

import { SellerSidebar } from "@/components/SellerSidebar";
import AccessDenied from "@/components/AccessDenied";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { useEffect, useState } from "react";

function AuthenticatedSellerLayout(props: { children: React.ReactNode, params: { lang: Locale }}) {
    const { params: { lang }, children } = props;
    const [dictionary, setDictionary] = useState<Awaited<ReturnType<typeof getDictionary>> | null>(null);
    const isDevelopment = process.env.NEXT_PUBLIC_APP_MODE === 'development';
    const hasPermission = isDevelopment;

    useEffect(() => {
      getDictionary(lang).then(setDictionary);
    }, [lang]);

    if (!dictionary) {
        return <div>Loading...</div>; // Or a proper loading state
    }

    if (!hasPermission) {
      return <AccessDenied dictionary={dictionary.errors} />;
    }
  
    return (
        <div className="dark bg-background text-foreground min-h-screen">
          <SellerSidebar lang={lang} dictionary={dictionary}>
            {children}
          </SellerSidebar>
        </div>
      )
}

export default AuthenticatedSellerLayout;
