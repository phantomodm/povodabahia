
"use client";

import Link from "next/link";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "./ui/button";
import { Menu, CircleUserRound, Network, Bell, Shield, ArrowLeft, Users, Newspaper, Home, MessagesSquare, Utensils, Store, Briefcase, Heart } from "lucide-react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Locale } from "@/i18n-config";
import LocaleSwitcher from "./LocaleSwitcher";
import { getDictionary } from "@/lib/get-dictionary";

type AppHeaderProps = {
    title?: string;
    showBackButton?: boolean;
    lang: Locale;
    dictionary: Awaited<ReturnType<typeof getDictionary>>
}

export function AppHeader({ title, showBackButton = false, lang, dictionary }: AppHeaderProps) {
  const pathname = usePathname();
  
  const tNav = dictionary.nav;
  const tHeader = dictionary.header;

  const menuItems = [
      { href: `/${lang}/social`, label: tNav.timeline, icon: Newspaper },
      { href: `/${lang}/forum`, label: tNav.forum, icon: MessagesSquare },
      { href: `/${lang}/community`, label: tNav.community, icon: Users },
      { href: `/${lang}/dating`, label: tNav.dating, icon: Heart },
      { href: `/${lang}/network`, label: tNav.network, icon: Network },
      { href: `/${lang}/notifications`, label: tNav.notifications, icon: Bell },
      { href: `/${lang}/admin/moderate`, label: tNav.admin, icon: Shield },
  ];

  const getTitle = () => {
    if (title) return title;
    
    const pathSegments = pathname.split('/');
    const currentPath = pathSegments.length > 2 ? pathSegments[2] : '';
    
    switch (currentPath) {
      case 'social':
        return tHeader.timeline;
      case 'forum':
        return tHeader.forum;
      case 'journalism':
          return tHeader.journalism;
      case 'community':
        return tHeader.community;
       case 'dating':
        return tHeader.dating;
      case 'network':
        return tHeader.network;
      case 'notifications':
        return tHeader.notifications;
      case 'admin':
        return tHeader.admin;
      case 'food':
        return tHeader.food;
      case 'market':
        return tHeader.market;
      case 'services':
        return tHeader.services;
      default:
        return <h1 className="text-2xl font-headline text-primary">{tHeader.title}</h1>;
    }
  }


  const renderTitle = () => {
    const pageTitle = getTitle();
    if (typeof pageTitle === 'string') {
        return <h1 className="text-xl font-headline text-center font-bold">{pageTitle}</h1>;
    }
    return pageTitle;
  }

  return (
    <header className="p-4 flex justify-between items-center sticky top-0 bg-background/80 backdrop-blur-sm z-10 border-b">
        <div className="flex items-center gap-2">
        {showBackButton ? (
             <Link href={`/${lang}/`} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                <ArrowLeft className="w-5 h-5" />
             </Link>
        ) : (
            <Sheet>
                <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                    <Menu className="h-6 w-6" />
                    <span className="sr-only">{tNav.menu}</span>
                </Button>
                </SheetTrigger>
                <SheetContent side="left">
                <SheetHeader>
                    <SheetTitle className="font-headline text-2xl text-primary">{tNav.menu}</SheetTitle>
                </SheetHeader>
                <nav className="mt-8 flex flex-col gap-2">
                    {menuItems.map((item) => {
                    const isActive = pathname.includes(item.href);
                    return (
                        <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                            "flex items-center gap-3 rounded-md p-3 text-lg transition-colors",
                            isActive
                            ? "bg-primary/10 text-primary font-bold"
                            : "text-muted-foreground hover:bg-muted/50"
                        )}
                        >
                        <item.icon className="h-6 w-6" />
                        <span>{item.label}</span>
                        </Link>
                    );
                    })}
                </nav>
                </SheetContent>
            </Sheet>
        )}
      </div>

      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        {renderTitle()}
      </div>

      <div className="flex items-center gap-2">
        <LocaleSwitcher />
        <Button variant="ghost" size="icon">
            <CircleUserRound className="h-6 w-6" />
            <span className="sr-only">{tNav.profile}</span>
        </Button>
      </div>

    </header>
  );
}
