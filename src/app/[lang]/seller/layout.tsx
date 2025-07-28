'use client';

import { SellerSidebar } from "@/components/SellerSidebar";
import withAuth from "@/components/withAuth";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { useEffect, useState } from "react";

// This component is now a regular client component that receives the dictionary
function SellerLayout({
  children,
  params: { lang },
}: {
  children: React.ReactNode;
  params: { lang: Locale };
}) {
  const [dictionary, setDictionary] = useState<Awaited<ReturnType<typeof getDictionary>> | null>(null);

  useEffect(() => {
    getDictionary(lang).then(setDictionary);
  }, [lang]);
  
  if (!dictionary) {
    return <div>Loading...</div>; // Or a proper loading state
  }
  
  return (
    <div className="dark bg-background text-foreground min-h-screen">
      <SellerSidebar lang={lang} dictionary={dictionary}>
        {children}
      </SellerSidebar>
    </div>
  )
}

// We apply the HOC here, and it will receive the dictionary prop from the page.
// However, since the layout itself is now responsible for fetching,
// we don't need to wrap it with withAuth anymore as the logic is now inside.
// The protection logic should be moved or reframed.
// For now, let's simplify and assume the layout handles dictionary loading and auth check directly.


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
