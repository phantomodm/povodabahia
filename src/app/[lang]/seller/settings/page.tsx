
'use client';

import { getProducts, updateSale } from "@/app/actions/products";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { format } from 'date-fns';
import Image from "next/image";
import { useEffect, useState } from "react";
import dynamic from 'next/dynamic';
import { Skeleton } from "@/components/ui/skeleton";


function SaleForm({ product }: { product: any }) {

    const removeSaleAction = async () => {
        "use server";
        const formData = new FormData();
        formData.append('productId', product.id);
        await updateSale(formData);
    }

    return (
        <form action={updateSale} className="flex items-end gap-2">
            <input type="hidden" name="productId" value={product.id} />
            <div className="space-y-1 grow">
                <Label htmlFor={`sale-price-${product.id}`} className="text-xs">Preço (R$)</Label>
                <Input
                    id={`sale-price-${product.id}`}
                    name="salePrice"
                    type="number"
                    step="0.01"
                    placeholder={product.price.toFixed(2)}
                    defaultValue={product.salePrice?.toFixed(2)}
                />
            </div>
            <div className="space-y-1">
                 <Label htmlFor={`sale-date-${product.id}`} className="text-xs">Data Final</Label>
                <Input
                    id={`sale-date-${product.id}`}
                    name="saleDateEnd"
                    type="date"
                    defaultValue={product.saleDateEnd ? format(product.saleDateEnd.toDate(), 'yyyy-MM-dd') : ''}
                />
            </div>
            <Button type="submit">Salvar</Button>
            {product.onSale && (
                <form action={removeSaleAction}>
                    <Button type="submit" variant="ghost">Remover</Button>
                </form>
            )}
        </form>
    );
}

export default function SellerSettingsPage() {
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProducts = async () => {
            const prods = await getProducts();
            setProducts(prods);
            setLoading(false);
        }
        fetchProducts();
    }, []);

    if (loading) {
        return <Skeleton className="h-96 w-full p-6" />
    }

    return (
        <div className="p-6 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Gerenciar Promoções de Produtos</CardTitle>
                    <CardDescription>Defina preços promocionais e datas de término para seus produtos.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Produto</TableHead>
                                <TableHead>Preço Original</TableHead>
                                <TableHead className="w-[450px]">Configurar Promoção</TableHead>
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
        </div>
    );
}
