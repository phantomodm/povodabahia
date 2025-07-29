
'use client';

import Image from "next/image";
import Link from "next/link";
import { MainLayout } from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, ChevronDown, Store, BadgePercent, PlusCircle, Trash2, Zap, LoaderCircle, Inbox } from "lucide-react";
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
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useEffect, useState, useTransition, useMemo } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "next/navigation";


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
      <Trash2 className="w-4 h-4 text-white" />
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
                    Vender Produto
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="font-headline text-2xl text-primary">Novo Produto</DialogTitle>
                    <DialogDescription>Descreva seu produto e nossa IA irá gerar uma descrição, imagem e categoria.</DialogDescription>
                </DialogHeader>
                <form action={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Nome do Produto</Label>
                        <Input id="name" name="name" placeholder="Ex: Bolsa de Palha" required disabled={isPending}/>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="price">Preço (R$)</Label>
                        <Input id="price" name="price" placeholder="Ex: 75.00" type="number" step="0.01" required disabled={isPending} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="description">Breve Descrição</Label>
                        <Textarea id="description" name="description" placeholder="Bolsa trançada à mão..." required disabled={isPending} />
                    </div>
                    <DialogFooter>
                        <Button type="submit" className="bg-accent hover:bg-accent/90" disabled={isPending}>
                            {isPending && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                            Publicar Produto
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}

function MarketplaceSearch({ products, lang, dictionary }: { products: any[], lang: Locale, dictionary: any }) {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");
    
    const t = dictionary.market;

    const filteredProducts = useMemo(() => {
        if (!search) return [];
        return products.filter(p =>
            p.name.toLowerCase().includes(search.toLowerCase()) ||
            p.description.toLowerCase().includes(search.toLowerCase())
        ).slice(0, 10); // Limit to 10 suggestions
    }, [products, search]);

    const handleSelect = (productId: string) => {
        router.push(`/${lang}/market/${productId}`);
        setOpen(false);
    };

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder={t.searchPlaceholder}
                        className="pl-10 h-12 text-base"
                    />
                </div>
            </PopoverTrigger>
            <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
                <Command>
                    <CommandInput placeholder={t.searchPlaceholder} value={search} onValueChange={setSearch} />
                    <CommandList>
                        <CommandEmpty>Nenhum produto encontrado.</CommandEmpty>
                        <CommandGroup>
                            {filteredProducts.map((product) => (
                                <CommandItem
                                    key={product.id}
                                    value={product.name}
                                    onSelect={() => handleSelect(product.id)}
                                >
                                    <div className="flex items-center gap-2">
                                        <Image
                                            src={product.imageUrl || "https://placehold.co/100x100"}
                                            alt={product.name}
                                            width={32}
                                            height={32}
                                            className="w-8 h-8 object-cover rounded-sm"
                                        />
                                        <span>{product.name}</span>
                                    </div>
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}


const PRODUCT_CATEGORIES = ["Acessórios", "Instrumentos", "Vestuário", "Decoração"];

export default function MarketPage({ params: { lang } }: { params: { lang: Locale }}) {
    const [dictionary, setDictionary] = useState<Awaited<ReturnType<typeof getDictionary>> | null>(null);
    const [products, setProducts] = useState<any[]>([]);
    const [promotions, setPromotions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeCategory, setActiveCategory] = useState<string | null>(null);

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

    const filteredProducts = useMemo(() => {
        if (!activeCategory) return products;
        return products.filter(p => p.category === activeCategory);
    }, [products, activeCategory]);

    const promotedProductIds = new Set(promotions.map(p => p.productId));
  
    const promotedProducts = useMemo(() => {
        return products
            .map((p: any) => {
                const promotion = promotions.find(promo => promo.productId === p.id);
                return promotion ? { ...p, promotion: promotion } : p;
            })
            .filter((p: any) => p.promotion)
            .filter((p: any) => !activeCategory || p.promotion.targetingCategory === activeCategory || !p.promotion.targetingCategory);
    }, [products, promotions, activeCategory]);


    const regularProducts = filteredProducts.filter((p: any) => !promotedProductIds.has(p.id));

    if (loading || !dictionary) {
        return (
            <MainLayout lang={lang} dictionary={dictionary!}>
                <AppHeader lang={lang} dictionary={dictionary!} />
                <div className="p-4 space-y-6">
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-56 w-full" />
                    <div className="grid grid-cols-2 gap-4">
                        <Skeleton className="h-64 w-full" />
                        <Skeleton className="h-64 w-full" />
                    </div>
                </div>
            </MainLayout>
        );
    }
  
    const t = dictionary.market;

    return (
        <MainLayout lang={lang} dictionary={dictionary}>
        <AppHeader lang={lang} dictionary={dictionary} />
        <div className="p-4 space-y-6">
            <div className="flex justify-between items-center">
                <div>
                <h1 className="text-3xl font-headline text-primary flex items-center gap-2">
                    <Store className="w-8 h-8" />
                    {t.title}
                </h1>
                <p className="text-muted-foreground">{t.description}</p>
                </div>
                <CreateProductDialog dictionary={dictionary} />
            </div>

            <MarketplaceSearch products={products} lang={lang} dictionary={dictionary} />

            <div className="flex gap-2 overflow-x-auto pb-2">
                <Button variant={activeCategory === null ? 'default' : 'outline'} onClick={() => setActiveCategory(null)}>Todos</Button>
                {PRODUCT_CATEGORIES.map(category => (
                    <Button key={category} variant={activeCategory === category ? 'default' : 'outline'} onClick={() => setActiveCategory(category)}>
                        {category}
                    </Button>
                ))}
            </div>

            {promotedProducts.length > 0 && (
                <section className="space-y-4">
                    <div className="flex items-center gap-2">
                        <Zap className="w-6 h-6 text-yellow-500" />
                        <h2 className="text-2xl font-headline text-primary">Destaques</h2>
                    </div>
                    <div className="flex gap-4 overflow-x-auto pb-2 -mx-4 px-4">
                        {promotedProducts.map((product: any) => (
                            <form key={product.id} action={async () => {
                                'use server';
                                await trackClick(product.promotion.id);
                            }} className="group flex-shrink-0 w-2/3 sm:w-1/3">
                                <Link href={`/${lang}/market/${product.id}`} className="block h-full" onClick={(e) => (e.currentTarget.closest('form') as HTMLFormElement).requestSubmit()}>
                                    <Card className="overflow-hidden h-full flex flex-col hover:shadow-xl transition-shadow duration-300">
                                        <CardHeader className="p-0 relative">
                                        <Image
                                            src={product.imageUrl || "https://placehold.co/600x400"}
                                            alt={product.name}
                                            width={600}
                                            height={300}
                                            className="w-full h-40 object-cover transition-transform duration-300 group-hover:scale-105"
                                        />
                                        <Badge variant="destructive" className="absolute top-2 left-2 flex items-center gap-1">
                                            <Zap className="w-3 h-3"/> Destaque
                                        </Badge>
                                        <DeleteButton id={product.id} />
                                        </CardHeader>
                                        <CardContent className="p-3 flex-grow">
                                            <p className="font-bold text-base leading-tight truncate">{product.name}</p>
                                            <p className="text-xs text-muted-foreground mt-1">{product.seller}</p>
                                        </CardContent>
                                        <CardFooter className="p-3 pt-0">
                                            <p className="font-bold text-primary text-lg">R$ {product.price.toFixed(2)}</p>
                                        </CardFooter>
                                    </Card>
                                </Link>
                            </form>
                        ))}
                    </div>
                </section>
            )}


            <h2 className="text-2xl font-headline">{activeCategory || "Todos os Produtos"}</h2>

            {regularProducts.length > 0 ? (
                <div className="grid grid-cols-2 gap-4">
                {regularProducts.map((product: any) => (
                    <Link key={product.id} href={`/${lang}/market/${product.id}`} className="group">
                    <Card className="overflow-hidden h-full flex flex-col hover:shadow-xl transition-shadow duration-300">
                        <CardHeader className="p-0 relative">
                        <Image
                            src={product.imageUrl || "https://placehold.co/600x400"}
                            alt={product.name}
                            width={600}
                            height={300}
                            className="w-full h-40 object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <Badge variant="secondary" className="absolute top-2 left-2">{product.category}</Badge>
                        <DeleteButton id={product.id} />
                        </CardHeader>
                        <CardContent className="p-3 flex-grow">
                        <p className="font-bold text-base leading-tight">{product.name}</p>
                        <p className="text-xs text-muted-foreground mt-1">{product.seller}</p>
                        </CardContent>
                        <CardFooter className="p-3 pt-0">
                            <p className="font-bold text-primary text-lg">R$ {product.price.toFixed(2)}</p>
                        </CardFooter>
                    </Card>
                    </Link>
                ))}
                </div>
            ) : (
                <div className="text-center py-16 text-muted-foreground flex flex-col items-center gap-4">
                    <Inbox className="w-16 h-16" />
                    <p className="font-bold text-xl">Nenhum produto encontrado</p>
                    <p>Tente ajustar seus filtros.</p>
                </div>
            )}
        </div>
        </MainLayout>
    );
}

    

    