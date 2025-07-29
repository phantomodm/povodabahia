
'use client';

import { SellerSidebar } from "@/components/SellerSidebar";
import { Locale } from "@/i18n-config";
import withAuth from "@/components/withAuth";


function SellerLayout({ children, lang, dictionary }: { children: React.ReactNode, lang: Locale, dictionary: any }) {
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

// We wrap the authorized layout with withAuth HOC to protect the seller section
export default withAuth(SellerLayout);
