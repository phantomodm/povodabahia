
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Newspaper, MessagesSquare, Store, Briefcase, Facebook, Twitter, Instagram } from "lucide-react";
import { cn } from "@/lib/utils";
import { Locale } from "@/i18n-config";
import type { getDictionary } from "@/lib/get-dictionary";

export function BottomNav({ lang, dictionary }: { lang: Locale, dictionary: Awaited<ReturnType<typeof getDictionary>> }) {
  const pathname = usePathname();
  
  if (!dictionary?.nav) {
    return null; // Don't render if dictionary is not loaded
  }

  const t = dictionary.nav;

  const navItems = [
    { href: `/${lang}/`, label: t.home, icon: Home },
    { href: `/${lang}/journalism`, label: t.journalism, icon: Newspaper },
    { href: `/${lang}/social`, label: t.social, icon: MessagesSquare },
    { href: `/${lang}/market`, label: t.marketplace, icon: Store },
    { href: `/${lang}/services`, label: t.services, icon: Briefcase },
  ];
  
  const footerLinks = {
      navigation: [
          { href: `/${lang}/`, label: t.home },
          { href: `/${lang}/social`, label: t.social },
          { href: `/${lang}/journalism`, label: t.journalism },
          { href: `/${lang}/forum`, label: t.forum },
      ],
      services: [
          { href: `/${lang}/market`, label: t.marketplace },
          { href: `/${lang}/food`, label: dictionary.header.food },
          { href: `/${lang}/services`, label: t.services },
          { href: `/${lang}/dating`, label: t.dating },
      ],
      sellers: [
          { href: `/${lang}/seller/dashboard`, label: t.seller_dashboard },
          { href: `/${lang}/services/register`, label: "Seja um Prestador" },
      ],
      legal: [
          { href: '#', label: 'Termos de Serviço' },
          { href: '#', label: 'Política de Privacidade' },
      ]
  }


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
      <footer className="hidden lg:block bg-muted/40 border-t">
        <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
                <div className="md:col-span-2">
                    <h3 className="text-2xl font-headline text-primary">Povo da Bahia</h3>
                    <p className="mt-2 text-muted-foreground">O super-app da sua comunidade, conectando pessoas, serviços e a cultura local em um só lugar.</p>
                </div>
                 <div>
                    <h4 className="font-semibold text-foreground tracking-wider uppercase">Navegação</h4>
                    <ul className="mt-4 space-y-2">
                       {footerLinks.navigation.map(link => (
                         <li key={link.href}><Link href={link.href} className="text-muted-foreground hover:text-primary transition-colors">{link.label}</Link></li>
                       ))}
                    </ul>
                </div>
                 <div>
                    <h4 className="font-semibold text-foreground tracking-wider uppercase">Serviços</h4>
                    <ul className="mt-4 space-y-2">
                       {footerLinks.services.map(link => (
                         <li key={link.href}><Link href={link.href} className="text-muted-foreground hover:text-primary transition-colors">{link.label}</Link></li>
                       ))}
                    </ul>
                </div>
                <div>
                    <h4 className="font-semibold text-foreground tracking-wider uppercase">Parceiros</h4>
                     <ul className="mt-4 space-y-2">
                       {footerLinks.sellers.map(link => (
                         <li key={link.href}><Link href={link.href} className="text-muted-foreground hover:text-primary transition-colors">{link.label}</Link></li>
                       ))}
                    </ul>
                </div>
            </div>
            <div className="mt-8 border-t border-border pt-8 flex flex-col md:flex-row items-center justify-between">
                <p className="text-sm text-muted-foreground">&copy; {new Date().getFullYear()} Povo da Bahia. Todos os direitos reservados.</p>
                <div className="flex space-x-6 mt-4 md:mt-0">
                    <Link href="#" className="text-muted-foreground hover:text-primary"><span className="sr-only">Facebook</span><Facebook className="h-6 w-6" /></Link>
                    <Link href="#" className="text-muted-foreground hover:text-primary"><span className="sr-only">Instagram</span><Instagram className="h-6 w-6" /></Link>
                    <Link href="#" className="text-muted-foreground hover:text-primary"><span className="sr-only">Twitter</span><Twitter className="h-6 w-6" /></Link>
                </div>
            </div>
        </div>
      </footer>
    </>
  );
}
