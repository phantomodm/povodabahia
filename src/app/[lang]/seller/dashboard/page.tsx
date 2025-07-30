
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, ArrowRight, DollarSign, Package, Newspaper, HelpCircle, Users, ShoppingCart, Megaphone } from "lucide-react";
import Link from "next/link";
import { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";
import { getAppStatistics } from "@/app/actions/stats";


const SalesChart = dynamic(() => import('@/components/SalesChart').then(mod => mod.SalesChart), {
    loading: () => <Skeleton className="h-[350px] w-full" />,
});


const topProducts = [
    { name: "Bolsa de Palha", image: "https://placehold.co/100x100", hint: "straw bag", sales: 150 },
    { name: "Escultura de Orixá", image: "https://placehold.co/100x100", hint: "wood sculpture", sales: 95 },
    { name: "Pano da Costa", image: "https://placehold.co/100x100", hint: "african fabric", sales: 80 },
]

export default async function SellerDashboardPage({ params: { lang } }: { params: { lang: Locale }}) {
    const dictionary = await getDictionary(lang);
    const stats = await getAppStatistics();
    const t = dictionary.seller_dashboard;
    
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
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-headline text-primary">{t.dashboard.title}</h1>
                    <p className="text-muted-foreground">{t.dashboard.description}</p>
                </div>
                 <div className="flex gap-2">
                    <Button>
                        <PlusCircle className="mr-2 h-5 w-5" />
                        {t.dashboard.quick_actions.add_product}
                    </Button>
                </div>
            </div>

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
            
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
                <Card className="lg:col-span-4">
                    <CardHeader>
                        <CardTitle className="font-headline text-2xl">{t.sales_chart.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="pl-2">
                        <SalesChart dictionary={dictionary}/>
                    </CardContent>
                </Card>

                 <Card className="lg:col-span-3">
                    <CardHeader>
                        <CardTitle className="font-headline text-2xl">{t.top_products.title}</CardTitle>
                        <CardDescription>{t.top_products.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {topProducts.map(product => (
                                <div key={product.name} className="flex items-center gap-4">
                                     <Avatar className="h-12 w-12 rounded-md">
                                        <AvatarImage src={product.image} data-ai-hint={product.hint} />
                                        <AvatarFallback className="rounded-md">
                                            <Package />
                                        </AvatarFallback>
                                     </Avatar>
                                    <div className="flex-grow">
                                        <p className="font-semibold">{product.name}</p>
                                        <p className="text-sm text-muted-foreground">{product.sales} {t.top_products.sales}</p>
                                    </div>
                                    <Button variant="outline" size="sm">
                                        {t.top_products.view} <ArrowRight className="ml-1 h-4 w-4" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
