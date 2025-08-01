
import { MainLayout } from "@/components/MainLayout";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { getProducts } from "@/app/actions/products";
import Link from "next/link";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Star, BadgePercent } from "lucide-react";

const ProductCard = ({ product, lang }: { product: any, lang: Locale }) => {
    const isCurrentlyOnSale = product.onSale && product.salePrice;

    return (
         <Link href={`/${lang}/market/${product.id}`} className="group">
            <Card className="overflow-hidden h-full flex flex-col hover:shadow-xl transition-shadow duration-300">
                <CardHeader className="p-0 relative">
                    <Image
                        src={product.imageUrl || "https://placehold.co/600x400"}
                        alt={product.name}
                        width={600}
                        height={300}
                        className="w-full h-40 object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <Badge variant="destructive" className="absolute top-2 left-2">OFERTA</Badge>
                </CardHeader>
                <CardContent className="p-3 flex-grow">
                    <p className="font-bold text-base leading-tight">{product.name}</p>
                    <p className="text-xs text-muted-foreground mt-1">{product.seller}</p>
                </CardContent>
                <CardFooter className="p-3 pt-0 flex-col items-start">
                    <div className="flex items-baseline gap-2">
                        <p className="font-bold text-primary text-lg">
                            R$ {Number(product.salePrice).toFixed(2)}
                        </p>
                        <p className="text-sm text-muted-foreground line-through">
                            R$ {product.price.toFixed(2)}
                        </p>
                    </div>
                    {product.ratingCount > 0 && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                            <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                            <span>{product.averageRating.toFixed(1)} ({product.ratingCount})</span>
                        </div>
                    )}
                </CardFooter>
            </Card>
        </Link>
    )
}


export default async function OffersPage({ params: { lang } }: { params: { lang: Locale }}) {
    const dictionary = await getDictionary(lang);
    const allProducts = await getProducts();
    const saleProducts = allProducts.filter(p => p.onSale && p.salePrice);
  
    return (
        <MainLayout lang={lang} dictionary={dictionary}>
            <AppHeader lang={lang} dictionary={dictionary} showBackButton/>
            <div className="p-4 space-y-6 max-w-4xl mx-auto">
                <header className="text-center">
                    <BadgePercent className="w-16 h-16 mx-auto text-primary" />
                    <h1 className="text-4xl font-headline mt-4">Ofertas Especiais</h1>
                    <p className="text-muted-foreground mt-2">Aproveite os melhores descontos em produtos locais por tempo limitado.</p>
                </header>

                {saleProducts.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {saleProducts.map((product: any) => (
                        <ProductCard key={product.id} product={product} lang={lang} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16 text-muted-foreground">
                        <p className="font-bold text-xl">Nenhuma oferta disponível no momento</p>
                        <p>Volte em breve para conferir as novidades.</p>
                    </div>
                )}
            </div>
        </MainLayout>
    );
}
