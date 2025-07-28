import { AppHeader } from "@/components/AppHeader";
import { MainLayout } from "@/components/MainLayout";

export default function NetworkPage() {
  return (
    <MainLayout>
      <AppHeader title="Rede" />
      <div className="p-4">
        <p className="text-center text-muted-foreground">Página de rede de contatos em construção.</p>
      </div>
    </MainLayout>
  );
}
