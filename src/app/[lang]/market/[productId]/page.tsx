
'use client';

import { MainLayout } from "@/components/MainLayout";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { sanitizeAndLinkify } from "@/lib/sanitize";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";


// This is the Server Component that fetches data.
export default function ProductDetailPage({ params: { lang, productId } }: { params: { lang: Locale, productId: string }}) {
    const [dictionary, setDictionary] = useState<Awaited<ReturnType<typeof getDictionary>> | null>(null);

    useEffect(() => {
        const fetchDict = async () => {
            const d = await getDictionary(lang);
            setDictionary(d);
        }
        fetchDict();
    }, [lang]);

    // Sanitize the product ID from the route parameter
    const sanitizedProductId = sanitizeAndLinkify(productId);

    if (!dictionary) {
        return (
            <MainLayout lang={lang} dictionary={dictionary || {nav: {}}}>
                <AppHeader lang={lang} dictionary={dictionary || {nav: {}, header: {}, profile_menu: {}}} showBackButton />
                <div className="space-y-4 p-4">
                    <Skeleton className="w-full aspect-square" />
                    <Skeleton className="h-8 w-3/4" />
                    <Skeleton className="h-6 w-1/2" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-24 w-full" />
                </div>
            </MainLayout>
        );
    }
    
    return (
        <ProductDetailClient
            lang={lang}
            productId={sanitizedProductId}
            dictionary={dictionary}
        />
    );
}
