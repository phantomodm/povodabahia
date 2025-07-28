import { AppHeader } from "@/components/AppHeader";
import { MainLayout } from "@/components/MainLayout";

export default function NotificationsPage() {
  return (
    <MainLayout>
      <AppHeader title="Avisos" />
      <div className="p-4">
        <p className="text-center text-muted-foreground">Página de avisos e notificações em construção.</p>
      </div>
    </MainLayout>
  );
}
