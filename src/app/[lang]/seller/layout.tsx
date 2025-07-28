'use client';

import { SellerSidebar } from "@/components/SellerSidebar";
import withAuth from "@/components/withAuth";
import { Locale } from "@/i18n-config";
import type { getDictionary } from "@/lib/get-dictionary";
import { useEffect, useState } from "react";

function SellerLayout({
  children,
  lang,
  dictionary,
}: {
  children: React.ReactNode;
  lang: Locale;
  dictionary: Awaited<ReturnType<typeof getDictionary>>;
}) {
  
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

export default withAuth(SellerLayout);
