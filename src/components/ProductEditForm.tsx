

'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState, useTransition, useEffect, useMemo } from "react";
import { useToast } from "@/components/ui/use-toast";
import { getCategories, updateProduct } from "@/app/actions/products";
import { LoaderCircle, UploadCloud, Trash2, PlusCircle, X } from "lucide-react";
import Image from "next/image";
import { Badge } from "./ui/badge";
import { Table, TableBody, TableCell, TableHeader, TableHead, TableRow } from "./ui/table";


function generateVariantCombinations(options: { name: string, values: string[] }[]): Record<string, string>[] {
    if (!options || options.length === 0 || options.some(o => o.values.length === 0)) {
        return [];
    }

    let variants: Record<string, string>[] = [{}];

    for (const option of options) {
        const newVariants: Record<string, string>[] = [];
        for (const variant of variants) {
            for (const value of option.values) {
                newVariants.push({
                    ...variant,
                    [option.name]: value
                });
            }
        }
        variants = newVariants;
    }

    return variants;
}


export function ProductEditForm({ product }: { product: any }) {
    const { toast } = useToast();
    const [isPending, startTransition] = useTransition();
    const [options, setOptions] = useState(product.options || []);
    const [variants, setVariants] = useState(product.variants || []);
    const [newOptionName, setNewOptionName] = useState('');
    const [newOptionValue, setNewOptionValue] = useState('');
    const [categories, setCategories] = useState<any[]>([]);
    
    useEffect(() => {
        const fetchCategories = async () => {
            const fetchedCategories = await getCategories();
            setCategories(fetchedCategories);
        };
        fetchCategories();
    }, []);

    useEffect(() => {
        const newCombinations = generateVariantCombinations(options);
        
        // Preserve existing variant data (price, inventory) when combinations match
        const updatedVariants = newCombinations.map(combo => {
            const comboKey = Object.entries(combo).sort().join('-');
            const existingVariant = variants.find((v: any) => {
                const existingKey = Object.entries(v.options).sort().join('-');
                return existingKey === comboKey;
            });
            return existingVariant || {
                options: combo,
                price: product.price,
                inventory: 10,
                sku: Object.values(combo).join('-').toUpperCase(),
            };
        });
        
        setVariants(updatedVariants);

    }, [options, product.price]);


    const handleAddOption = () => {
        if (newOptionName.trim() && !options.some((o: any) => o.name === newOptionName)) {
            setOptions([...options, { name: newOptionName.trim(), presentation: 'radio', values: [] }]);
            setNewOptionName('');
        }
    };

    const handleAddOptionValue = (optionName: string) => {
        if (newOptionValue.trim()) {
            setOptions(options.map((opt: any) => 
                opt.name === optionName 
                ? { ...opt, values: [...opt.values, newOptionValue.trim()] } 
                : opt
            ));
            setNewOptionValue('');
        }
    };
    
    const handleRemoveOptionValue = (optionName: string, valueToRemove: string) => {
         setOptions(options.map((opt: any) => 
            opt.name === optionName 
            ? { ...opt, values: opt.values.filter((v: string) => v !== valueToRemove) } 
            : opt
        ));
    }
    
     const handleRemoveOption = (optionName: string) => {
        setOptions(options.filter((opt: any) => opt.name !== optionName));
    };
    
    const handleVariantChange = (index: number, field: 'price' | 'inventory', value: string) => {
        const newVariants = [...variants];
        newVariants[index] = { ...newVariants[index], [field]: Number(value) };
        setVariants(newVariants);
    }


    const handleSubmit = async (formData: FormData) => {
        formData.append('options', JSON.stringify(options));
        formData.append('variants', JSON.stringify(variants));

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
                            <CardTitle>Variantes e Opções</CardTitle>
                            <CardDescription>Defina as opções do seu produto, como cor ou tamanho, e gerencie o preço e estoque de cada combinação.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                           <div className="space-y-4 p-4 border rounded-lg">
                               <h4 className="font-semibold">Opções</h4>
                                {options.map((opt: any, index: number) => (
                                    <div key={index} className="p-3 border rounded-md bg-muted/50">
                                        <div className="flex justify-between items-center mb-2">
                                            <Label className="text-base font-bold">{opt.name}</Label>
                                            <Button variant="ghost" size="icon" onClick={() => handleRemoveOption(opt.name)}><X className="w-4 h-4"/></Button>
                                        </div>
                                        <div className="flex flex-wrap gap-2 mb-2">
                                            {opt.values.map((val: string) => (
                                                <Badge key={val} variant="secondary" className="text-sm">
                                                    {val} 
                                                    <button type="button" onClick={() => handleRemoveOptionValue(opt.name, val)} className="ml-1.5"><X className="w-3 h-3"/></button>
                                                </Badge>
                                            ))}
                                        </div>
                                        <div className="flex gap-2">
                                            <Input value={newOptionValue} onChange={(e) => setNewOptionValue(e.target.value)} placeholder={`Adicionar valor para ${opt.name}`}/>
                                            <Button type="button" onClick={() => handleAddOptionValue(opt.name)}>Adicionar</Button>
                                        </div>
                                    </div>
                                ))}
                                <div className="flex gap-2">
                                    <Input value={newOptionName} onChange={(e) => setNewOptionName(e.target.value)} placeholder="Nova opção (ex: Cor)"/>
                                    <Button type="button" onClick={handleAddOption}>
                                        <PlusCircle className="mr-2 h-4 w-4"/> Adicionar Opção
                                    </Button>
                                </div>
                           </div>

                           {variants.length > 0 && (
                               <div>
                                   <h4 className="font-semibold mb-2">Variantes Geradas ({variants.length})</h4>
                                   <div className="max-h-80 overflow-auto border rounded-md">
                                       <Table>
                                           <TableHeader className="sticky top-0 bg-muted z-10">
                                               <TableRow>
                                                   {options.map((o: any) => <TableHead key={o.name}>{o.name}</TableHead>)}
                                                   <TableHead>Preço (R$)</TableHead>
                                                   <TableHead>Estoque</TableHead>
                                               </TableRow>
                                           </TableHeader>
                                           <TableBody>
                                                {variants.map((variant, index) => (
                                                    <TableRow key={index}>
                                                        {options.map((o: any) => <TableCell key={o.name}>{variant.options[o.name]}</TableCell>)}
                                                        <TableCell>
                                                            <Input 
                                                                type="number" 
                                                                step="0.01" 
                                                                value={variant.price}
                                                                onChange={(e) => handleVariantChange(index, 'price', e.target.value)}
                                                                className="w-24"
                                                            />
                                                        </TableCell>
                                                        <TableCell>
                                                             <Input 
                                                                type="number" 
                                                                step="1" 
                                                                value={variant.inventory}
                                                                onChange={(e) => handleVariantChange(index, 'inventory', e.target.value)}
                                                                 className="w-20"
                                                            />
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                           </TableBody>
                                       </Table>
                                   </div>
                               </div>
                           )}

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
                     <Card className="sticky top-6">
                        <CardHeader>
                            <CardTitle>Organização</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                             <div className="space-y-2">
                                <Label htmlFor="price">Preço Padrão (R$)</Label>
                                <Input id="price" name="price" type="number" step="0.01" defaultValue={product.price} required />
                                <p className="text-xs text-muted-foreground">Este é o preço base para novas variantes. Você pode definir preços diferentes para cada variante na tabela.</p>
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="categoryId">Categoria</Label>
                                 <Select name="categoryId" defaultValue={product.categoryId} required>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selecione uma categoria" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {categories.map((category) => (
                                            <SelectItem key={category.id} value={category.id}>{category.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </CardContent>
                        <CardFooter>
                           <Button type="submit" className="w-full" disabled={isPending}>
                                {isPending && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                                Atualizar Produto
                            </Button>
                        </CardFooter>
                    </Card>
                </div>
            </div>
        </form>
    )
}
