
'use client';

import { SellerSidebar } from "@/components/SellerSidebar";
import AccessDenied from "@/components/AccessDenied";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { useEffect, useState } from "react";
import withAuth from "@/components/withAuth";


function SellerLayout({ children, lang }: { children: React.ReactNode, lang: Locale }) {
    const [dictionary, setDictionary] = useState<Awaited<ReturnType<typeof getDictionary>> | null>(null);

    useEffect(() => {
        const fetchDictionary = async () => {
            const dict = await getDictionary(lang);
            setDictionary(dict);
        };
        fetchDictionary();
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

// We wrap the authorized layout with withAuth HOC
const AuthenticatedSellerLayout = withAuth(SellerLayout);


// This is the main export which is a server component that fetches the dictionary
export default function Layout({ children, params: { lang } }: { children: React.ReactNode, params: { lang: Locale }}) {
    // The dictionary is fetched in the client component now
    return <AuthenticatedSellerLayout lang={lang}>{children}</AuthenticatedSellerLayout>
}
