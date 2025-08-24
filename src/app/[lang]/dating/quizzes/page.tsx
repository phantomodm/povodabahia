
import { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import { DatingQuizClient } from "@/components/DatingQuizClient";


export default async function DatingQuizPage({ params: { lang } }: { params: { lang: Locale }}) {
    const dictionary = await getDictionary(lang);
    return <DatingQuizClient dictionary={dictionary} lang={lang} />;
}
