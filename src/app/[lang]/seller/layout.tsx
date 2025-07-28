
'use client';

import { SellerSidebar } from "@/components/SellerSidebar";
import AccessDenied from "@/components/AccessDenied";
import { Locale } from "@/i18n-config";
import type { getDictionary } from "@/lib/get-dictionary";
import { ComponentType, useEffect, useState } from "react";
import withAuth from "@/components/withAuth";


function SellerLayout({ children, dictionary, lang }: { children: React.ReactNode, dictionary: Awaited<ReturnType<typeof getDictionary>>, lang: Locale }) {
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
export default function Layout({ children, params: { lang, dictionary } }: { children: React.ReactNode, params: { lang: Locale, dictionary: Awaited<ReturnType<typeof getDictionary>> }}) {
    
    return <AuthenticatedSellerLayout lang={lang} dictionary={dictionary}>{children}</AuthenticatedSellerLayout>
}
