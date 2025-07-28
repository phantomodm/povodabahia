
import { SellerSidebar } from "@/components/SellerSidebar";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";

export default async function SellerLayout({
  children,
  params: { lang },
}: {
  children: React.ReactNode;
  params: { lang: Locale };
}) {
  const dictionary = await getDictionary(lang);
  return (
    <div className="dark bg-background text-foreground min-h-screen">
      <SellerSidebar lang={lang} dictionary={dictionary}>
        {children}
      </SellerSidebar>
    </div>
  )
}
