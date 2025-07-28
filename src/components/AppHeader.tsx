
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
import { Menu, CircleUserRound, Home, Newspaper, Users, Network, Bell, Shield, ArrowLeft } from "lucide-react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const menuItems = [
    { href: "/network", label: "Rede", icon: Network },
    { href: "/notifications", label: "Avisos", icon: Bell },
    { href: "/admin/moderate", label: "Admin", icon: Shield },
];

type AppHeaderProps = {
    title?: string;
    showBackButton?: boolean;
}

export function AppHeader({ title, showBackButton = false }: AppHeaderProps) {
  const pathname = usePathname();

  const renderTitle = () => {
    if (title) {
        return <h1 className="text-xl font-headline text-center font-bold">{title}</h1>;
    }
    return <h1 className="text-2xl font-headline text-primary">Povo da Bahia</h1>
  }

  return (
    <header className="p-4 flex justify-between items-center sticky top-0 bg-background/80 backdrop-blur-sm z-10 border-b">
        <div className="flex items-center gap-2">
        {showBackButton ? (
             <Link href="/" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                <ArrowLeft className="w-5 h-5" />
             </Link>
        ) : (
            <Sheet>
                <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                    <Menu className="h-6 w-6" />
                    <span className="sr-only">Abrir menu</span>
                </Button>
                </SheetTrigger>
                <SheetContent side="left">
                <SheetHeader>
                    <SheetTitle className="font-headline text-2xl text-primary">Menu</SheetTitle>
                </SheetHeader>
                <nav className="mt-8 flex flex-col gap-2">
                    {menuItems.map((item) => {
                    const isActive = pathname === item.href;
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

      <Button variant="ghost" size="icon">
        <CircleUserRound className="h-6 w-6" />
        <span className="sr-only">Perfil</span>
      </Button>
    </header>
  );
}
