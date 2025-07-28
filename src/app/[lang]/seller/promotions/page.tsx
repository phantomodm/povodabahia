

'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Megaphone, PlusCircle, Check, ChevronsUpDown } from "lucide-react";
import { createPromotion } from "@/app/actions/promotions";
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
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from 'date-fns';
import { useEffect, useState } from 'react';
import type { getDictionary } from '@/lib/get-dictionary';
import { Locale } from '@/i18n-config';
import { Skeleton } from '@/components/ui/skeleton';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { cn } from "@/lib/utils";

const PRODUCT_CATEGORIES = ["Acessórios", "Instrumentos", "Vestuário", "Decoração"];
const INTEREST_OPTIONS = PRODUCT_CATEGORIES.map(cat => ({ value: cat.toLowerCase(), label: cat }));


function CreatePromotionDialog({ products, dictionary }: { products: any[], dictionary: any }) {
    const [open, setOpen] = useState(false);
    const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
    
    const t = dictionary.seller_promotions;

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>
                    <PlusCircle className="mr-2 h-5 w-5"/>
                    {t.create_new_promotion}
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="font-headline text-2xl">{t.dialog.title}</DialogTitle>
                    <DialogDescription>{t.dialog.description}</DialogDescription>
                </DialogHeader>
                <form action={createPromotion}>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="productId">{t.dialog.product_label}</Label>
                            <Select name="productId" required>
                                <SelectTrigger>
                                    <SelectValue placeholder={t.dialog.product_placeholder} />
                                </SelectTrigger>
                                <SelectContent>
                                    {products.map((product: any) => (
                                        <SelectItem key={product.id} value={product.id}>{product.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="targetingCategory">{t.dialog.placement_category_label}</Label>
                            <Select name="targetingCategory">
                                <SelectTrigger>
                                    <SelectValue placeholder={t.dialog.placement_category_placeholder} />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">{t.dialog.placement_category_all}</SelectItem>
                                    {PRODUCT_CATEGORIES.map((category) => (
                                        <SelectItem key={category} value={category}>{category}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Interest Targeting */}
                        <div className="space-y-2">
                            <Label>{t.dialog.interest_targeting_label}</Label>
                            <input type="hidden" name="targetingInterests" value={selectedInterests.join(',')} />
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        role="combobox"
                                        className="w-full justify-between"
                                    >
                                        <span className="truncate">
                                            {selectedInterests.length > 0 ? `${selectedInterests.length} ${t.dialog.interests_selected}` : t.dialog.interest_placeholder}
                                        </span>
                                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-full p-0">
                                    <Command>
                                        <CommandInput placeholder={t.dialog.interest_search_placeholder} />
                                        <CommandList>
                                            <CommandEmpty>{t.dialog.interest_none_found}</CommandEmpty>
                                            <CommandGroup>
                                                {INTEREST_OPTIONS.map((option) => (
                                                    <CommandItem
                                                        key={option.value}
                                                        value={option.value}
                                                        onSelect={(currentValue) => {
                                                            setSelectedInterests(prev => 
                                                                prev.includes(currentValue)
                                                                    ? prev.filter(item => item !== currentValue)
                                                                    : [...prev, currentValue]
                                                            );
                                                        }}
                                                    >
                                                        <Check
                                                            className={cn(
                                                                "mr-2 h-4 w-4",
                                                                selectedInterests.includes(option.value) ? "opacity-100" : "opacity-0"
                                                            )}
                                                        />
                                                        {option.label}
                                                    </CommandItem>
                                                ))}
                                            </CommandGroup>
                                        </CommandList>
                                    </Command>
                                </PopoverContent>
                            </Popover>
                            <div className="flex flex-wrap gap-1 pt-1">
                                {selectedInterests.map(interest => (
                                    <Badge key={interest} variant="secondary">
                                        {INTEREST_OPTIONS.find(o => o.value === interest)?.label || interest}
                                    </Badge>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="dailyBudget">{t.dialog.daily_budget_label}</Label>
                            <Input id="dailyBudget" name="dailyBudget" type="number" step="1" min="5" placeholder="Ex: 20.00" required />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="startDate">{t.dialog.start_date_label}</Label>
                                <Input id="startDate" name="startDate" type="date" required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="endDate">{t.dialog.end_date_label}</Label>
                                <Input id="endDate" name="endDate" type="date" required />
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="submit">{t.dialog.submit_button}</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}


export default function SellerPromotionsPage({ params: { lang } }: { params: { lang: Locale }}) {
    const [promotions, setPromotions] = useState<any[]>([]);
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [dictionary, setDictionary] = useState<any>(null);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            
            // Dynamically import actions and dictionary
            const dict = await getDictionary(lang);
            setDictionary(dict);

            const { getPromotions } = await import('@/app/actions/promotions');
            const { getProducts } = await import('@/app/actions/products');

            const [promos, prods] = await Promise.all([
                getPromotions(),
                getProducts()
            ]);

            setPromotions(promos);
            setProducts(prods);
            setLoading(false);
        };
        fetchData();
    }, [lang]);

    if (loading || !dictionary) {
        return (
            <div className="p-6">
                 <div className="flex justify-between items-center mb-6">
                    <Skeleton className="h-12 w-1/2" />
                    <Skeleton className="h-10 w-48" />
                 </div>
                 <Card>
                    <CardHeader>
                        <Skeleton className="h-8 w-1/3" />
                        <Skeleton className="h-4 w-2/3" />
                    </CardHeader>
                    <CardContent>
                        <Skeleton className="h-48 w-full" />
                    </CardContent>
                 </Card>
            </div>
        )
    }

    const t = dictionary.seller_promotions;

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <CardTitle className="text-3xl font-headline flex items-center gap-2">
                        <Megaphone className="w-8 h-8 text-primary" />
                        {t.title}
                    </CardTitle>
                    <CardDescription>{t.description}</CardDescription>
                </div>
                <CreatePromotionDialog products={products} dictionary={dictionary}/>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>{t.table_title}</CardTitle>
                    <CardDescription>{t.table_description}</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{t.table_headers.product}</TableHead>
                                <TableHead>{t.table_headers.status}</TableHead>
                                <TableHead>{t.table_headers.period}</TableHead>
                                <TableHead className="text-right">{t.table_headers.budget}</TableHead>
                                <TableHead className="text-right">{t.table_headers.impressions}</TableHead>
                                <TableHead className="text-right">{t.table_headers.clicks}</TableHead>
                                <TableHead className="text-right">{t.table_headers.ctr}</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {promotions.length > 0 ? promotions.map((promo: any) => (
                                <TableRow key={promo.id}>
                                    <TableCell className="font-medium">{promo.productName}</TableCell>
                                    <TableCell><Badge>{promo.status}</Badge></TableCell>
                                    <TableCell>
                                        {format(promo.startDate.toDate(), 'dd/MM/yyyy')} - {format(promo.endDate.toDate(), 'dd/MM/yyyy')}
                                    </TableCell>
                                    <TableCell className="text-right">R$ {promo.dailyBudget.toFixed(2)}</TableCell>
                                    <TableCell className="text-right">{promo.impressions}</TableCell>
                                    <TableCell className="text-right">{promo.clicks}</TableCell>
                                    <TableCell className="text-right">{promo.ctr}</TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                                        {t.no_promotions}
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
