import { i18n } from "@/i18n-config";
import { BottomNav } from "@/components/BottomNav";

export async function generateStaticParams() {
  return i18n.locales.map((locale) => ({ lang: locale }));
}

export default function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { lang: string };
}) {
  return (
    <html lang={params.lang}>
      <body>
        {children}
        <BottomNav />
      </body>
    </html>
  );
}
