import { AppHeader } from "@/components/AppHeader";
import { MainLayout } from "@/components/MainLayout";
import { Locale } from "@/i18n-config";

export default function NetworkPage({ params: { lang } }: { params: { lang: Locale }}) {
  return (
    <MainLayout lang={lang}>
      <AppHeader lang={lang} />
      <div className="p-4">
        <p className="text-center text-muted-foreground">Página de rede de contatos em construção.</p>
      </div>
    </MainLayout>
  );
}
