
'use client';

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart2, Shield } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { Locale } from "@/i18n-config";

export function AdminTabs({ lang }: { lang: Locale }) {
    const pathname = usePathname();
    const router = useRouter();

    const handleTabChange = (value: string) => {
        router.push(`/${lang}/admin/${value}`);
    };

    const currentTab = pathname.split('/')[3] || 'moderate';

    return (
        <Tabs value={currentTab} onValueChange={handleTabChange} className="w-full">
            <TabsList>
                <TabsTrigger value="moderate">
                    <Shield className="w-4 h-4 mr-2" />
                    Moderação e Configurações
                </TabsTrigger>
                <TabsTrigger value="stats">
                    <BarChart2 className="w-4 h-4 mr-2" />
                    Estatísticas
                </TabsTrigger>
            </TabsList>
        </Tabs>
    );
}
