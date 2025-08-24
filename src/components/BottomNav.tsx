
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Newspaper, MessagesSquare, Store, Briefcase } from "lucide-react";
import { cn } from "@/lib/utils";
import { Locale } from "@/i18n-config";
import type { getDictionary } from "@/lib/get-dictionary";

export function BottomNav({ lang, dictionary: t }: { lang: Locale, dictionary: Awaited<ReturnType<typeof getDictionary>>['nav'] }) {
  const pathname = usePathname();

  const navItems = [
    { href: `/${lang}/`, label: t.home, icon: Home },
    { href: `/${lang}/journalism`, label: t.journalism, icon: Newspaper },
    { href: `/${lang}/social`, label: t.social, icon: MessagesSquare },
    { href: `/${lang}/market`, label: t.marketplace, icon: Store },
    { href: `/${lang}/services`, label: t.services, icon: Briefcase },
  ];

  return (
    <>
      {/* Mobile/Tablet Bottom Nav */}
      <footer className="fixed bottom-0 left-0 right-0 bg-nav border-t z-50 lg:hidden">
        <nav className="flex justify-around items-center h-16 max-w-2xl mx-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== `/${lang}/` && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center w-full h-full transition-colors duration-200 text-nav-foreground/70",
                  isActive ? "!text-nav-foreground" : "hover:text-nav-foreground"
                )}
              >
                <item.icon className="h-6 w-6" />
                <span className={cn("text-xs font-medium", isActive && "font-bold")}>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </footer>

      {/* Desktop Footer */}
      <footer className="hidden lg:block bg-nav border-t py-8">
        <nav className="max-w-7xl mx-auto flex justify-center space-x-8">
        {navItems.map((item) => {
          return (
            <Link key={item.href} href={item.href} className="text-nav-foreground/70 hover:text-nav-foreground transition-colors duration-200 text-sm font-medium">
              {item.label}
            </Link>
          );
        })}
      </nav>
    </footer>
    </>
  );
}
