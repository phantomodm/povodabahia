

'use client';

import Image from "next/image";
import Link from "next/link";
import { MainLayout } from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, ChevronDown, Store, BadgePercent, PlusCircle, Trash2, Zap, LoaderCircle, Inbox, Star, Settings, SwatchBook, SlidersHorizontal, X } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import type { getDictionary } from "@/lib/get-dictionary";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { createProduct, getProducts, deleteProduct } from "@/app/actions/products";
import { getPromotions, trackClick } from "@/app/actions/promotions";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useEffect, useState, useTransition, useMemo, useCallback } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { usePathname, useRouter } from "next/navigation";
import { MarketplaceSearch } from "@/components/MarketplaceSearch";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { getDictionary } from "@/lib/get-dictionary";
import { MarketplaceFilters, FilterState } from "@/components/MarketplaceFilters";


function DeleteButton({ id }: { id: string }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleDelete = () => {
    startTransition(async () => {
      await deleteProduct(id);
    });
  };

  return (
    <Button 
      variant="ghost" 
      size="icon" 
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        handleDelete();
      }} 
      disabled={isPending}
      className="absolute top-1 right-1 bg-black/50 hover:bg-black/70 rounded-full h-7 w-7"
    >
      {isPending ? <LoaderCircle className="w-4 h-4 text-white animate-spin" /> : <Trash2 className="w-4 h-4 text-white" />}
    </Button>
  );
}

function CreateProductDialog({ dictionary }: { dictionary: any }) {
    const [isPending, startTransition] = useTransition();
    const t = dictionary.market;

    const handleSubmit = (formData: FormData) => {
        startTransition(async () => {
            await createProduct(formData);
        });
    }

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button className="bg-accent hover:bg-accent/90">
                    <PlusCircle className="mr-2 h-5 w-5" />
                    Vender Produto ou Serviço
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="font-headline text-2xl text-primary">Novo Produto ou Serviço</DialogTitle>
                    <DialogDescription>Descreva seu item e nossa IA irá gerar uma descrição, imagem e categoria.</DialogDescription>
                </DialogHeader>
                <form action={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Nome do Produto/Serviço</Label>
                        <Input id="name" name="name" placeholder="Ex: Bolsa de Palha, Tour pelo Pelourinho" required disabled={isPending}/>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="price">Preço (R$)</Label>
                        <Input id="price" name="price" placeholder="Ex: 75.00" type="number" step="0.01" required disabled={isPending} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="description">Breve Descrição</Label>
                        <Textarea id="description" name="description" placeholder="Bolsa trançada à mão ou Tour guiado..." required disabled={isPending} />
                    </div>
                    <DialogFooter>
                        <Button type="submit" className="bg-accent hover:bg-accent/90" disabled={isPending}>
                            {isPending && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                            Publicar
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}

const ProductCard = ({ product, lang, isSellerView }: { product: any, lang: Locale, isSellerView: boolean }) => {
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
                    <div className="absolute top-2 left-2 flex flex-col gap-1">
                        <Badge variant="secondary">{product.category}</Badge>
                         {isCurrentlyOnSale && (
                            <Badge variant="destructive">OFERTA</Badge>
                        )}
                        {isSellerView && product.variants?.length > 0 && (
                             <Badge variant="outline" className="bg-background/80 backdrop-blur-sm">
                                <SwatchBook className="mr-1 h-3 w-3" />
                                Variantes
                            </Badge>
                        )}
                    </div>
                    {product.promotion ? (
                        <Badge variant="destructive" className="absolute top-2 right-2 flex items-center gap-1">
                            <Zap className="w-3 h-3"/> Destaque
                        </Badge>
                    ) : (
                       isSellerView && <DeleteButton id={product.id} />
                    )}
                </CardHeader>
                <CardContent className="p-3 flex-grow">
                    <p className="font-bold text-base leading-tight">{product.name}</p>
                    <p className="text-xs text-muted-foreground mt-1">{product.seller}</p>
                </CardContent>
                <CardFooter className="p-3 pt-0 flex-col items-start">
                    <div className="flex items-baseline gap-2">
                        <p className={cn(
                            "font-bold text-primary",
                            isCurrentlyOnSale ? "text-lg" : "text-lg"
                        )}>
                            R$ {Number(isCurrentlyOnSale ? product.salePrice : product.price).toFixed(2)}
                        </p>
                        {isCurrentlyOnSale && (
                            <p className="text-sm text-muted-foreground line-through">
                                R$ {product.price.toFixed(2)}
                            </p>
                        )}
                    </div>
                    {product.ratingCount > 0 && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                            <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                            <span>{product.averageRating.toFixed(1)} ({product.ratingCount})</span>
                        </div>
                    )}
                     {isSellerView && (
                        <Link href={`/${lang}/seller/products/${product.id}/edit`} className="w-full mt-2">
                            <Button variant="outline" size="sm" className="w-full">
                                <Settings className="mr-2 h-4 w-4" />
                                Editar Produto
                            </Button>
                        </Link>
                    )}
                </CardFooter>
            </Card>
        </Link>
    )
}

export default function MarketPage({ lang }: { lang: Locale }) {
    const [dictionary, setDictionary] = useState<Awaited<ReturnType<typeof getDictionary>> | null>(null);
    const [products, setProducts] = useState<any[]>([]);
    const [promotions, setPromotions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const pathname = usePathname();
    const { user } = useAuth();
    const isSellerView = pathname.includes('/seller');

    const [filters, setFilters] = useState<FilterState>({
        categories: [],
        priceRange: [0, 500],
        rating: 0,
        onSale: false,
    });
    
    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            const dict = await getDictionary(lang);
            setDictionary(dict);

            const allProducts = await getProducts();
            const allPromotions = await getPromotions();

            setProducts(allProducts);
            setPromotions(allPromotions);
            setLoading(false);
        };
        fetchData();
    }, [lang]);
    
    const sellerProducts = useMemo(() => {
        if (!isSellerView || !user) return [];
        return products.filter(p => p.sellerId === user.uid);
    }, [products, isSellerView, user]);

    const displayedProducts = isSellerView ? sellerProducts : products;

    const filteredProducts = useMemo(() => {
        return displayedProducts.filter(p => {
            const { categories, priceRange, rating, onSale } = filters;
            const price = p.onSale ? p.salePrice : p.price;

            if (categories.length > 0 && !categories.includes(p.category)) return false;
            if (price < priceRange[0] || price > priceRange[1]) return false;
            if (rating > 0 && (p.averageRating || 0) < rating) return false;
            if (onSale && !p.onSale) return false;

            return true;
        });
    }, [displayedProducts, filters]);
    
    const promotedProductIds = new Set(promotions.map(p => p.productId));
  
    const promotedProducts = useMemo(() => {
        return displayedProducts
            .map((p: any) => {
                const promotion = promotions.find(promo => promo.productId === p.id);
                return promotion ? { ...p, promotion: promotion } : p;
            })
            .filter((p: any) => p.promotion)
            // Apply category filter to promotions as well
            .filter((p: any) => filters.categories.length === 0 || filters.categories.includes(p.category));
    }, [displayedProducts, promotions, filters.categories]);

    const regularProducts = filteredProducts.filter((p: any) => !promotedProductIds.has(p.id));
    
    const handleFilterReset = (filterKey: keyof FilterState) => {
        setFilters(prev => {
            const newFilters = { ...prev };
            switch (filterKey) {
                case 'categories': newFilters.categories = []; break;
                case 'priceRange': newFilters.priceRange = [0, 500]; break;
                case 'rating': newFilters.rating = 0; break;
                case 'onSale': newFilters.onSale = false; break;
            }
            return newFilters;
        });
    };
    
    if (loading || !dictionary) {
        return (
            <div className="flex flex-col min-h-screen">
                <header className="p-4 border-b">
                    <Skeleton className="h-10 w-full" />
                </header>
                <main className="flex-1 p-4 space-y-6">
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-56 w-full" />
                    <div className="grid grid-cols-2 gap-4">
                        <Skeleton className="h-64 w-full" />
                        <Skeleton className="h-64 w-full" />
                    </div>
                </main>
            </div>
        );
    }
  
    const t = dictionary.market;
    
    return (
        <MainLayout lang={lang} dictionary={dictionary}>
        <AppHeader lang={lang} dictionary={dictionary} />
        <div className="p-4 md:p-8 space-y-6">
             <header className="max-w-3xl mx-auto text-center py-8">
                <Store className="w-20 h-20 mx-auto text-primary" />
                <h1 className="text-4xl md:text-5xl font-headline mt-4">{isSellerView ? "Meus Produtos" : t.title}</h1>
                <p className="text-muted-foreground mt-2 text-lg">{isSellerView ? "Gerencie os produtos da sua loja" : t.description}</p>
                 {isSellerView && <div className="mt-4"><CreateProductDialog dictionary={dictionary} /></div>}
            </header>

            <div className="flex flex-row gap-2 max-w-4xl mx-auto">
                <div className="flex-grow">
                  <MarketplaceSearch products={products} lang={lang} dictionary={dictionary} />
                </div>
                <MarketplaceFilters filters={filters} onFilterChange={setFilters} />
            </div>

            {/* Applied Filters Display */}
            <div className="flex flex-wrap gap-2 items-center justify-center max-w-4xl mx-auto">
                 {filters.categories.map(cat => (
                    <Badge key={cat} variant="secondary" className="pl-2">
                        {cat}
                        <button onClick={() => setFilters(f => ({...f, categories: f.categories.filter(c => c !== cat)}))} className="ml-1.5 p-0.5 rounded-full hover:bg-background/50"><X className="h-3 w-3"/></button>
                    </Badge>
                ))}
                {filters.onSale && (
                    <Badge variant="secondary" className="pl-2">
                        Em oferta
                         <button onClick={() => handleFilterReset('onSale')} className="ml-1.5 p-0.5 rounded-full hover:bg-background/50"><X className="h-3 w-3"/></button>
                    </Badge>
                )}
                 {filters.rating > 0 && (
                     <Badge variant="secondary" className="pl-2 flex items-center gap-1">
                        <Star className="h-3 w-3 text-yellow-500"/> {filters.rating} e acima
                        <button onClick={() => handleFilterReset('rating')} className="ml-1.5 p-0.5 rounded-full hover:bg-background/50"><X className="h-3 w-3"/></button>
                    </Badge>
                )}
                {(filters.priceRange[0] > 0 || filters.priceRange[1] < 500) && (
                    <Badge variant="secondary" className="pl-2">
                        R${filters.priceRange[0]} - R${filters.priceRange[1]}
                        <button onClick={() => handleFilterReset('priceRange')} className="ml-1.5 p-0.5 rounded-full hover:bg-background/50"><X className="h-3 w-3"/></button>
                    </Badge>
                )}
            </div>

            {promotedProducts.length > 0 && !isSellerView && (
                <section className="space-y-4 max-w-4xl mx-auto">
                    <div className="flex items-center gap-2">
                        <Zap className="w-6 h-6 text-yellow-500" />
                        <h2 className="text-2xl font-headline text-primary">Destaques</h2>
                    </div>
                    <div className="flex gap-4 overflow-x-auto pb-2 -mx-4 px-4">
                        {promotedProducts.map((product: any) => (
                             <form key={product.id} action={trackClick.bind(null, product.promotion.id)} className="group flex-shrink-0 w-2/3 sm:w-1/3">
                                <ProductCard product={product} lang={lang} isSellerView={false} />
                            </form>
                        ))}
                    </div>
                </section>
            )}
            
            <div className="max-w-4xl mx-auto">
                <h2 className="text-2xl font-headline pt-4">{isSellerView ? "Todos os Seus Produtos" : "Todos os Produtos"} ({filteredProducts.length})</h2>

                {filteredProducts.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                    {regularProducts.map((product: any) => (
                       <ProductCard key={product.id} product={product} lang={lang} isSellerView={isSellerView} />
                    ))}
                    </div>
                ) : (
                    <div className="text-center py-16 text-muted-foreground flex flex-col items-center gap-4">
                        <Inbox className="w-16 h-16" />
                        <p className="font-bold text-xl">{isSellerView ? "Você ainda não tem produtos." : "Nenhum produto encontrado"}</p>
                        <p>{isSellerView ? "Clique em 'Vender Produto' para começar." : "Tente ajustar seus filtros."}</p>
                    </div>
                )}
            </div>
        </div>
        </MainLayout>
    );
}
