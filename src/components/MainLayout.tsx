import type { ReactNode } from "react";
import { BottomNav } from "./BottomNav";

type MainLayoutProps = {
  children: ReactNode;
};

export function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <main className="pb-20">{children}</main>
      <BottomNav />
    </div>
  );
}
