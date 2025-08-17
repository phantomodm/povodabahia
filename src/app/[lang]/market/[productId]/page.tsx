
import { MainLayout } from "@/components/MainLayout";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { sanitizeAndLinkify } from "@/lib/sanitize";


// This is the Server Component that fetches initial data.
export default async function ProductDetailPage({ params: { lang, productId } }: { params: { lang: Locale, productId: string }}) {
    const dictionary = await getDictionary(lang);

    // Sanitize the product ID from the route parameter
    const sanitizedProductId = sanitizeAndLinkify(productId);
    
    return (
      <MainLayout lang={lang} dictionary={dictionary}>
        <AppHeader lang={lang} dictionary={dictionary} showBackButton />
        <ProductDetailClient
            lang={lang}
            productId={sanitizedProductId}
            dictionary={dictionary}
        />
      </MainLayout>
    );
}
