import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import { i18n } from '@/i18n-config';
import { AuthProvider } from '@/hooks/use-auth';
import { CartProvider } from '@/hooks/use-cart.tsx';
import { SubscriptionProvider } from '@/hooks/use-subscription';
import { LocationProvider } from '@/hooks/use-location';
import { ServicesProvider } from '@/hooks/use-services';

export async function generateStaticParams() {
  return i18n.locales.map((locale) => ({ lang: locale }))
}

export const metadata: Metadata = {
  title: 'Povo da Bahia',
  description: 'The Bahian Community Super-App',
};

export default function RootLayout({
  children,
  params
}: Readonly<{
  children: React.ReactNode;
  params: { lang: string };
}>) {
  return (
    <html lang={params.lang}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Alegreya:ital,wght@0,400..900;1,400..900&family=Belleza&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <AuthProvider>
            <SubscriptionProvider>
                <CartProvider>
                    <LocationProvider>
                        <ServicesProvider>
                            {children}
                        </ServicesProvider>
                        <div id="recaptcha-container"></div>
                        <Toaster />
                    </LocationProvider>
                </CartProvider>
            </SubscriptionProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
