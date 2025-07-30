
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState, useTransition } from "react";
import { useToast } from "@/components/ui/use-toast";
import { updateProduct } from "@/app/actions/products";
import { LoaderCircle, UploadCloud, Trash2 } from "lucide-react";
import Image from "next/image";

const PRODUCT_CATEGORIES = ["Acessórios", "Instrumentos", "Vestuário", "Decoração"];

export function ProductEditForm({ product }: { product: any }) {
    const { toast } = useToast();
    const [isPending, startTransition] = useTransition();

    const handleSubmit = async (formData: FormData) => {
        startTransition(async () => {
            const result = await updateProduct(product.id, formData);
            if (result.error) {
                toast({ title: 'Erro ao Salvar', description: result.error, variant: 'destructive' });
            } else {
                toast({ title: 'Produto Atualizado!', description: 'As informações foram salvas com sucesso.' });
            }
        });
    }

    // In a real app, this would be a real drag-and-drop component with file handling logic.
    const PhotoUploader = () => (
        <div className="space-y-2">
            <h3 className="text-lg font-semibold">Fotos do Produto</h3>
            <p className="text-sm text-muted-foreground">
                Arraste e solte suas imagens aqui ou clique para selecionar os arquivos.
                Recomendamos imagens de alta qualidade (pelo menos 1080x1080px). A primeira imagem será a principal.
            </p>
            <div className="border-2 border-dashed rounded-lg p-8 text-center bg-muted/50 hover:border-primary transition-colors">
                <UploadCloud className="w-12 h-12 mx-auto text-muted-foreground" />
                <p className="mt-2 font-semibold">Arraste seus arquivos aqui</p>
                <p className="text-xs text-muted-foreground">PNG, JPG e GIF até 10MB</p>
                <Button type="button" variant="outline" className="mt-4">Procurar Arquivos</Button>
            </div>
             <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mt-4">
                {[product.imageUrl, "https://placehold.co/400x400"].map((img, index) => (
                    <div key={index} className="relative group">
                        <Image src={img} alt={`Product image ${index+1}`} width={100} height={100} className="w-full h-auto aspect-square object-cover rounded-md" />
                         <Button variant="destructive" size="icon" className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Trash2 className="h-4 w-4"/>
                        </Button>
                    </div>
                ))}
            </div>
        </div>
    );


    return (
        <form action={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Left Column for Details */}
                <div className="md:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Detalhes do Produto</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                             <div className="space-y-2">
                                <Label htmlFor="name">Nome do Produto</Label>
                                <Input id="name" name="name" defaultValue={product.name} required />
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="description">Descrição</Label>
                                <Textarea id="description" name="description" defaultValue={product.description} required rows={6}/>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                         <CardHeader>
                            <CardTitle>Gerenciamento de Fotos</CardTitle>
                            <CardDescription>Faça o upload e organize as imagens do seu produto.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <PhotoUploader />
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column for Pricing & Organization */}
                <div className="space-y-6">
                     <Card>
                        <CardHeader>
                            <CardTitle>Organização</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                             <div className="space-y-2">
                                <Label htmlFor="price">Preço (R$)</Label>
                                <Input id="price" name="price" type="number" step="0.01" defaultValue={product.price} required />
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="category">Categoria</Label>
                                 <Select name="category" defaultValue={product.category} required>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selecione uma categoria" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {PRODUCT_CATEGORIES.map((category) => (
                                            <SelectItem key={category} value={category}>{category}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </CardContent>
                    </Card>
                    <Button type="submit" className="w-full" disabled={isPending}>
                        {isPending && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                        Atualizar Produto
                    </Button>
                </div>
            </div>
        </form>
    )
}
