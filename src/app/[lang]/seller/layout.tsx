
'use client';

import { SellerSidebar } from "@/components/SellerSidebar";
import { Locale } from "@/i18n-config";
import withAuth from "@/components/withAuth";
import { useSubscription } from "@/hooks/use-subscription";
import AccessDenied from "@/components/AccessDenied";
import { Skeleton } from "@/components/ui/skeleton";
import { getDictionary } from "@/lib/get-dictionary";
import { useEffect, useState } from "react";


function SellerLayout({ children, lang, dictionary }: { children: React.ReactNode, lang: Locale, dictionary: any }) {
    const { subscriptionTier, loading } = useSubscription();
    
    if (loading || !dictionary) {
        return (
             <div className="flex flex-col min-h-screen">
                <header className="p-4 border-b">
                    <Skeleton className="h-10 w-full" />
                </header>
                <main className="flex-1 p-4">
                    <Skeleton className="h-[calc(100vh-150px)] w-full" />
                </main>
            </div>
        );
    }

    if (subscriptionTier !== 'vendor') {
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

// We wrap the authorized layout with withAuth HOC to protect the seller section
export default withAuth(SellerLayout);
