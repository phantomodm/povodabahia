
import { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import { DatingBrowseClient } from "@/components/DatingBrowseClient";

// This is now a pure Server Component.
export default async function DatingBrowsePage({ params: { lang } }: { params: { lang: Locale }}) {
    const dictionary = await getDictionary(lang);
    return <DatingBrowseClient dictionary={dictionary} lang={lang} />;
}
