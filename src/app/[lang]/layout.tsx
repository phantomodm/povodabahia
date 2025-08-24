import { i18n, Locale } from "@/i18n-config";
import { BottomNav } from "@/components/BottomNav";
import { getDictionary } from "@/lib/get-dictionary";

export async function generateStaticParams() {
  return i18n.locales.map((locale) => ({ lang: locale }));
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { lang: Locale };
}) {
  const dictionary = await getDictionary(params.lang);
  return (
    <html lang={params.lang}>
      <body>
        {children}
        <BottomNav lang={params.lang} dictionary={dictionary.nav} />
      </body>
    </html>
  );
}
