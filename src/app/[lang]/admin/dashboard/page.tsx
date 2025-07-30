
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getAppStatistics } from "@/app/actions/stats";
import { Users, Package, Newspaper, HelpCircle, Megaphone, DollarSign } from "lucide-react";

export default async function AdminDashboardPage() {
    const stats = await getAppStatistics();
    
    const statCards = [
        { title: "Total de Usuários", value: stats.totalUsers, icon: Users, description: "Usuários registrados" },
        { title: "Total de Produtos", value: stats.totalProducts, icon: Package, description: "Itens no marketplace" },
        { title: "Total de Reportagens", value: stats.totalReports, icon: Newspaper, description: "Notícias da comunidade" },
        { title: "Total de Perguntas", value: stats.totalQuestions, icon: HelpCircle, description: "Perguntas no fórum" },
        { title: "Promoções Ativas", value: stats.activeCampaigns, icon: Megaphone, description: "Campanhas de destaque" },
        { title: "Orçamento Diário Total", value: `R$ ${stats.totalDailyBudget.toFixed(2)}`, icon: DollarSign, description: "Gasto diário em promoções" },
    ];

    return (
        <div className="p-4 md:p-6 space-y-6">
            <CardHeader className="p-0">
                <CardTitle className="text-3xl font-headline text-primary">Painel do Administrador</CardTitle>
                <CardDescription>Visão geral e estatísticas da plataforma.</CardDescription>
            </CardHeader>
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {statCards.map((stat) => (
                    <Card key={stat.title}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                        <stat.icon className="h-5 w-5 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold">{stat.value}</div>
                        <p className="text-xs text-muted-foreground">{stat.description}</p>
                    </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    )
}
