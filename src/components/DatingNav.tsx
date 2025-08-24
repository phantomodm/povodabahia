
'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Send, Sparkles, Star, BrainCircuit } from "lucide-react";
import { cn } from "@/lib/utils";
import type { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import { Button } from "./ui/button";
import { useFeatureFlag } from "@/hooks/use-feature-flag";

export function DatingNav({ lang, dictionary }: { lang: Locale, dictionary: Awaited<ReturnType<typeof getDictionary>> }) {
    const pathname = usePathname();
    const t = dictionary.dating_nav;
    const premiumEnabled = useFeatureFlag('dating_premium_tier_enabled');
    
    const navItems = [
        { href: `/${lang}/dating/browse`, label: t.discover, icon: Sparkles },
        premiumEnabled && { href: `/${lang}/dating/likes`, label: t.likes, icon: Heart },
        { href: `/${lang}/dating/quizzes`, label: t.quizzes, icon: BrainCircuit },
        { href: `/${lang}/dating/sent-likes`, label: 'Enviados', icon: Send },
        { href: `/${lang}/dating`, label: t.plans, icon: Star },
    ].filter(Boolean) as { href: string, label: string, icon: React.ElementType }[];

    return (
        <div className="flex justify-center items-center gap-2 bg-muted p-1 rounded-lg">
            {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                    <Link key={item.href} href={item.href} className="flex-1">
                        <Button
                            variant={isActive ? "default" : "ghost"}
                            className="w-full"
                        >
                            <item.icon className="mr-2 h-4 w-4" />
                            {item.label}
                        </Button>
                    </Link>
                );
            })}
        </div>
    );
}
