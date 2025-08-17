
import { MainLayout } from "@/components/MainLayout";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { CommunityPageClient } from "@/components/CommunityPageClient";

// This is the main Server Component
export default async function CommunityPage({ params }: { params: { lang: Locale }}) {
    const dictionary = await getDictionary(params.lang);
    return <CommunityPageClient dictionary={dictionary} lang={params.lang} />;
}
