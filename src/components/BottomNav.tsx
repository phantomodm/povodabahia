"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Newspaper, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { Locale } from "@/i18n-config";
import { useEffect, useState } from "react";
import { getDictionary } from "@/lib/get-dictionary";

export function BottomNav({ lang }: { lang: Locale }) {
  const pathname = usePathname();
  const [t, setT] = useState<any>(null);

  useEffect(() => {
    getDictionary(lang).then(dict => setT(dict.nav));
  }, [lang]);

  if (!t) return null;

  const navItems = [
    { href: `/${lang}/`, label: t.home, icon: Home },
    { href: `/${lang}/timeline`, label: t.timeline, icon: Newspaper },
    { href: `/${lang}/community`, label: t.community, icon: Users },
  ];

  return (
    <footer className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-sm border-t z-50">
      <nav className="flex justify-around items-center h-16 max-w-2xl mx-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center w-full h-full transition-colors duration-200",
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <item.icon className="h-6 w-6" />
              <span className="text-xs font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </footer>
  );
}
