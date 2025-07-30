
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, ArrowRight, DollarSign, Package, Newspaper, HelpCircle, Users, ShoppingCart, Megaphone } from "lucide-react";
import Link from "next/link";
import { getDictionary } from "@/lib/get-dictionary";
import { Locale } from "@/i18n-config";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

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
    const t = dictionary.seller_dashboard;
    
    // In a real app, these stats would be scoped to the seller.
    const sellerStats = {
        totalSales: "R$ 12,543.21",
        newOrders: "+15",
        storefrontViews: "8,123",
        averageRating: "4.8"
    }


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

             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">{t.kpis.total_sales}</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{sellerStats.totalSales}</div>
                        <p className="text-xs text-muted-foreground">+20.1% {t.kpis.last_month}</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">{t.kpis.new_orders}</CardTitle>
                        <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{sellerStats.newOrders}</div>
                        <p className="text-xs text-muted-foreground">+5 {t.kpis.today}</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">{t.kpis.storefront_views}</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{sellerStats.storefrontViews}</div>
                        <p className="text-xs text-muted-foreground">+12.4% {t.kpis.last_month}</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">{t.kpis.average_rating}</CardTitle>
                        <Star className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{sellerStats.averageRating}</div>
                        <p className="text-xs text-muted-foreground">{t.kpis.based_on_256_reviews}</p>
                    </CardContent>
                </Card>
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
