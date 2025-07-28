
'use client';

import { SellerSidebar } from "@/components/SellerSidebar";
import withAuth from "@/components/withAuth";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { useEffect, useState } from "react";

function SellerLayout({
  children,
  params: { lang },
}: {
  children: React.ReactNode;
  params: { lang: Locale };
}) {
  const [dictionary, setDictionary] = useState<any>(null);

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

export default withAuth(SellerLayout);
