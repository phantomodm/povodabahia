
import { AppHeader } from "@/components/AppHeader";
import { MainLayout } from "@/components/MainLayout";
import { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import { getNotificationsForUser } from "@/app/actions/users";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bell, MapPin } from "lucide-react";
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default async function NotificationsPage({ params: { lang } }: { params: { lang: Locale }}) {
  const dictionary = await getDictionary(lang);
  const { data: notifications, error } = await getNotificationsForUser();

  const getIconForType = (type: string) => {
    switch (type) {
      case 'PATH_CROSSING':
        return <MapPin className="w-6 h-6 text-primary" />;
      default:
        return <Bell className="w-6 h-6 text-muted-foreground" />;
    }
  }

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} showBackButton />
      <div className="p-4 max-w-2xl mx-auto space-y-6">
        <CardHeader className="p-0">
          <CardTitle className="text-3xl font-headline text-primary flex items-center gap-2">
            <Bell className="w-8 h-8"/>
            Suas Notificações
          </CardTitle>
        </CardHeader>

        {error && <p className="text-destructive">{error}</p>}
        
        <div className="space-y-4">
          {notifications && notifications.length > 0 ? (
            notifications.map((notif: any) => (
              <Card key={notif.id} className="hover:bg-muted/50 transition-colors">
                <CardContent className="p-4 flex items-start gap-4">
                  <div className="mt-1">
                    {getIconForType(notif.type)}
                  </div>
                  <div className="flex-grow">
                    <p>{notif.message}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatDistanceToNow(new Date(notif.timestamp), { addSuffix: true, locale: ptBR })}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-16 text-muted-foreground">
              <Bell className="w-12 h-12 mx-auto" />
              <p className="mt-4 font-semibold">Nenhuma notificação por aqui.</p>
              <p className="text-sm">Quando algo importante acontecer, avisaremos você.</p>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}

