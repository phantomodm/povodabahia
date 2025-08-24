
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
import { Menu, CircleUserRound, Network, Bell, Shield, ArrowLeft, Users, Newspaper, Home, MessagesSquare, Utensils, Store, Briefcase, Heart, LogIn, LogOut, ShoppingCart, User, CreditCard, ShoppingBag, Landmark, Sparkles, Eye, Cog, FileText, ListTodo, BadgePercent } from "lucide-react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { useAuth } from "@/hooks/use-auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useCart } from "@/hooks/use-cart.tsx";
import { Badge } from "./ui/badge";
import { manageSubscription } from "@/app/actions/stripe";
import { SettingsMenu } from "./SettingsMenu";


type AppHeaderProps = {
    title?: string;
    showBackButton?: boolean;
    lang: Locale;
    dictionary: Awaited<ReturnType<typeof getDictionary>>
}

export function AppHeader({ title, showBackButton = false, lang, dictionary }: AppHeaderProps) {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const { cart } = useCart();
  
  if (!dictionary?.nav || !dictionary?.header || !dictionary?.profile_menu) {
    return null; // or a loading skeleton
  }

  const tNav = dictionary.nav;
  const tHeader = dictionary.header;
  const tProfileMenu = dictionary.profile_menu;

  const menuItems = [
      { href: `/${lang}/notifications`, label: tNav.notifications, icon: Bell },
      { href: `/${lang}/community`, label: tNav.community, icon: Users },
      { href: `/${lang}/dating/likes`, label: tNav.likes, icon: Heart, className: "text-primary" },
      { href: `/${lang}/forum`, label: tNav.forum, icon: MessagesSquare },
      { href: `/${lang}/journalism`, label: tNav.journalism, icon: Newspaper },
      { href: `/${lang}/offers`, label: tNav.offers, icon: BadgePercent },
      { href: `/${lang}/seller/dashboard`, label: tNav.seller_dashboard, icon: Cog },
      { href: `/${lang}/dating/browse`, label: tNav.dating, icon: Sparkles },
      { href: `/${lang}/network`, label: tNav.network, icon: Network },
      { href: `/${lang}/social`, label: tNav.social, icon: MessagesSquare },
      { href: `/${lang}/tourism`, label: tNav.tourism, icon: Landmark },
      { href: `/${lang}/market`, label: tNav.marketplace, icon: Store },
      { href: `/${lang}/services`, label: tNav.services, icon: Briefcase },
  ].sort((a, b) => (a.label || '').localeCompare(b.label || ''));


  const getTitle = () => {
    if (title) return title;
    
    if (!tHeader) return '';

    const pathSegments = pathname.split('/');
    const currentPath = pathSegments.length > 2 ? pathSegments[2] : '';
    
    switch (currentPath) {
      case 'social':
        return tHeader.social;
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
      case 'seller':
        return tHeader.seller_dashboard;
      case 'food':
        return tHeader.food;
      case 'market':
        return tHeader.market;
       case 'offers':
        return tHeader.offers;
      case 'services':
        return tHeader.services;
       case 'profile':
        return tHeader.profile;
      case 'tourism':
        return tHeader.tourism;
      case 'login':
        return "Login";
      case 'checkout':
          return dictionary.checkout.title;
      default:
        return <h1 className="text-2xl font-headline text-primary">{tHeader.title}</h1>;
    }
  }

  const handleManageSubscription = async () => {
    const { url, error } = await manageSubscription();
    if (error) {
        console.error(error);
        return;
    }
    if (url) {
        window.location.href = url;
    }
  }


  const renderTitle = () => {
    const pageTitle = getTitle();
    if (typeof pageTitle === 'string') {
        return <h1 className="truncate text-xl font-headline text-center font-bold text-nav-foreground">{pageTitle}</h1>;
    }
    return pageTitle;
  }

  const totalCartItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="p-4 flex justify-between items-center sticky top-0 bg-nav text-nav-foreground z-10 border-b">
        <div className="flex-1">
            {showBackButton ? (
                <Link href={`/${lang}/`} className="flex items-center gap-2 text-sm hover:text-nav-foreground/80 transition-colors">
                    <ArrowLeft className="w-5 h-5" />
                </Link>
            ) : (
                <Sheet>
                    <SheetTrigger asChild>
                    <Button variant="ghost" size="icon" className="text-nav-foreground hover:bg-nav/50 hover:text-nav-foreground">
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
                                : "text-muted-foreground hover:bg-muted/50",
                                item.className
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

        <div className="flex-1 text-center px-2">
            {renderTitle()}
        </div>

        <div className="flex-1 flex items-center justify-end gap-1">
            <SettingsMenu />
            <Button asChild variant="ghost" size="icon" className="relative text-nav-foreground hover:bg-nav/50 hover:text-nav-foreground">
                <Link href={`/${lang}/checkout`}>
                    <ShoppingCart className="h-6 w-6" />
                    {totalCartItems > 0 && (
                        <Badge variant="destructive" className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs">
                            {totalCartItems}
                        </Badge>
                    )}
                </Link>
            </Button>
            {user ? (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="relative h-8 w-8 rounded-full text-nav-foreground hover:bg-nav/50 hover:text-nav-foreground">
                            <Avatar className="h-9 w-9">
                                <AvatarImage src={user.photoURL || undefined} alt={user.displayName || 'User'} />
                                <AvatarFallback>{user.email?.[0].toUpperCase()}</AvatarFallback>
                            </Avatar>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuLabel>{tProfileMenu.my_account}</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                            <Link href={`/${lang}/profile`}>
                                <User className="mr-2 h-4 w-4" />
                                {tProfileMenu.edit_profile}
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href={`/${lang}/profile/orders`}>
                                <ShoppingBag className="mr-2 h-4 w-4" />
                                {tProfileMenu.my_orders}
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href={`/${lang}/profile/requests`}>
                                <ListTodo className="mr-2 h-4 w-4" />
                                {tProfileMenu.my_requests}
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={handleManageSubscription}>
                            <CreditCard className="mr-2 h-4 w-4" />
                            {tProfileMenu.manage_subscription}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={signOut}>
                            <LogOut className="mr-2 h-4 w-4" />
                            {tProfileMenu.logout}
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            ) : (
                <Link href={`/${lang}/login`}>
                    <Button variant="ghost" size="icon" className="text-nav-foreground hover:bg-nav/50 hover:text-nav-foreground">
                        <LogIn className="h-6 w-6" />
                        <span className="sr-only">{tNav.profile}</span>
                    </Button>
                </Link>
            )}
        </div>
    </header>
  );
}
