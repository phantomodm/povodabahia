import type { ReactNode } from "react";
import { BottomNav } from "./BottomNav";
import { Locale } from "@/i18n-config";

type MainLayoutProps = {
  children: ReactNode;
  lang: Locale;
};

export function MainLayout({ children, lang }: MainLayoutProps) {
  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <main className="pb-20">{children}</main>
      <BottomNav lang={lang}/>
    </div>
  );
}
