import type { ReactNode } from "react";
import { BottomNav } from "./BottomNav";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { NotificationPermission } from "./NotificationPermission";

type MainLayoutProps = {
  children: ReactNode;
  lang: Locale;
  dictionary: Awaited<ReturnType<typeof getDictionary>>
};

export function MainLayout({ children, lang, dictionary }: MainLayoutProps) {
  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <NotificationPermission />
      <main className="pb-20">{children}</main>
      <BottomNav lang={lang} dictionary={dictionary.nav}/>
    </div>
  );
}
