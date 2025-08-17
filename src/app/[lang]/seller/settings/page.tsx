
'use client';

import { getProducts, updateSale } from "@/app/actions/products";
import { getSellerProfile, updateSellerApiKey } from "@/app/actions/sellers";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { format } from 'date-fns';
import Image from "next/image";
import { useEffect, useState, useTransition } from "react";
import { useToast } from "@/components/ui/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { LoaderCircle, Settings, Palette } from "lucide-react";
import { AvailabilitySettings } from "@/components/AvailabilitySettings";

function SaleForm({ product }: { product: any }) {
    const { toast } = useToast();
    const [isPending, startTransition] = useTransition();

    const removeSaleAction = async () => {
        const formData = new FormData();
        formData.append('productId', product.id);
        startTransition(async () => {
            const result = await updateSale(formData);
             if (result.error) {
                toast({ title: 'Erro ao Remover Promoção', description: result.error, variant: 'destructive' });
            } else {
                toast({ title: 'Promoção Removida!' });
            }
        });
    };

    const handleUpdate = async (formData: FormData) => {
         startTransition(async () => {
            const result = await updateSale(formData);
            if (result.error) {
                toast({ title: 'Erro ao Atualizar Promoção', description: result.error, variant: 'destructive' });
            } else {
                toast({ title: 'Promoção Atualizada com Sucesso!' });
            }
        });
    }

    return (
        <form action={handleUpdate} className="flex items-end gap-2">
            <input type="hidden" name="productId" value={product.id} />
            <div className="space-y-1 grow">
                <Label htmlFor={`sale-price-${product.id}`} className="text-xs">Preço Promocional (R$)</Label>
                <Input
                    id={`sale-price-${product.id}`}
                    name="salePrice"
                    type="number"
                    step="0.01"
                    placeholder={product.price.toFixed(2)}
                    defaultValue={product.salePrice?.toFixed(2)}
                    required
                />
            </div>
            <div className="space-y-1">
                 <Label htmlFor={`sale-start-${product.id}`} className="text-xs">Data de Início</Label>
                <Input
                    id={`sale-start-${product.id}`}
                    name="saleDateStart"
                    type="date"
                    defaultValue={product.saleDateStart ? format(product.saleDateStart.toDate(), 'yyyy-MM-dd') : ''}
                />
            </div>
             <div className="space-y-1">
                 <Label htmlFor={`sale-end-${product.id}`} className="text-xs">Data Final</Label>
                <Input
                    id={`sale-end-${product.id}`}
                    name="saleDateEnd"
                    type="date"
                    defaultValue={product.saleDateEnd ? format(product.saleDateEnd.toDate(), 'yyyy-MM-dd') : ''}
                />
            </div>
            <Button type="submit" disabled={isPending}>
                {isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : 'Salvar'}
            </Button>
            {product.onSale && (
                <Button type="button" variant="ghost" onClick={removeSaleAction} disabled={isPending}>
                    {isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : 'Remover'}
                </Button>
            )}
        </form>
    );
}

function ApiSettingsForm({ apiKey }: { apiKey?: string }) {
    const { toast } = useToast();
    const [isPending, startTransition] = useTransition();

    const handleSubmit = (formData: FormData) => {
        startTransition(async () => {
            const result = await updateSellerApiKey(formData);
            if (result.error) {
                toast({ title: "Erro ao salvar chave", description: result.error, variant: "destructive" });
            } else {
                toast({ title: "Chave de API salva com sucesso!" });
            }
        });
    }

    return (
        <form action={handleSubmit} className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="google-api-key">Chave de API do Google AI</Label>
                <Input 
                    id="google-api-key" 
                    name="apiKey"
                    type="password" 
                    placeholder="Cole sua chave de API aqui" 
                    defaultValue={apiKey}
                />
                <p className="text-xs text-muted-foreground">
                    Sua chave será usada para gerar imagens de produtos. Você pode obter uma chave no <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="underline">Google AI Studio</a>.
                </p>
            </div>
            <Button type="submit" disabled={isPending}>
                {isPending && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                Salvar Chave de API
            </Button>
        </form>
    );
}

export default function SellerSettingsPage() {
    const [products, setProducts] = useState<any[]>([]);
    const [sellerProfile, setSellerProfile] = useState<any>(null); // To hold API key etc.
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            // In a real app, these would be separate, more optimized calls.
            const { getProducts } = await import('@/app/actions/products');
            const { getSellerProfile } = await import('@/app/actions/sellers');

            const [prods, profile] = await Promise.all([
                getProducts(),
                getSellerProfile()
            ]);
            setProducts(prods);
            setSellerProfile(profile);
            setLoading(false);
        }
        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="p-6 space-y-6">
                <Skeleton className="h-12 w-1/3" />
                <Skeleton className="h-64 w-full" />
                <Skeleton className="h-80 w-full" />
                <Skeleton className="h-56 w-full" />
            </div>
        )
    }

    return (
        <div className="p-4 md:p-6 space-y-6">
             <CardHeader className="p-0">
                <CardTitle className="text-3xl font-headline text-primary flex items-center gap-3">
                    <Settings className="w-8 h-8"/>
                    Configurações da Loja
                </CardTitle>
                <CardDescription>
                    Gerencie a disponibilidade, promoções, integrações e mais.
                </CardDescription>
            </CardHeader>
            
            <AvailabilitySettings initialAvailability={sellerProfile?.availability} />

             <Card>
                <CardHeader>
                    <CardTitle>Gerenciar Promoções de Produtos</CardTitle>
                    <CardDescription>Defina preços promocionais e datas de início e término para suas promoções.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Produto</TableHead>
                                <TableHead>Preço Original</TableHead>
                                <TableHead className="w-[550px]">Configurar Promoção</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {products.map(product => (
                                <TableRow key={product.id} className={cn(product.onSale && "bg-primary/5")}>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <Image 
                                                src={product.imageUrl}
                                                alt={product.name}
                                                width={40}
                                                height={40}
                                                className="w-10 h-10 object-cover rounded-md"
                                            />
                                            <span className="font-medium">{product.name}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>R$ {product.price.toFixed(2)}</TableCell>
                                    <TableCell>
                                        <SaleForm product={product} />
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Configurações de API</CardTitle>
                    <CardDescription>Conecte suas próprias chaves de API para usar os serviços de IA generativa.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ApiSettingsForm apiKey={sellerProfile?.googleApiKey} />
                </CardContent>
            </Card>

        </div>
    );
}
