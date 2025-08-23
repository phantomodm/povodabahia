
'use client';

import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
    SheetFooter,
    SheetClose,
} from "@/components/ui/sheet";
import { Button } from "./ui/button";
import { SlidersHorizontal, Star, BadgePercent } from "lucide-react";
import { Label } from "./ui/label";
import { Slider } from "./ui/slider";
import { Checkbox } from "./ui/checkbox";
import { Switch } from "./ui/switch";
import { cn } from "@/lib/utils";
import { getCategories } from "@/app/actions/products";
import { useEffect, useState } from "react";
import { Skeleton } from "./ui/skeleton";

export type FilterState = {
    categories: string[];
    priceRange: [number, number];
    rating: number;
    onSale: boolean;
};

type MarketplaceFiltersProps = {
    filters: FilterState;
    onFilterChange: React.Dispatch<React.SetStateAction<FilterState>>;
};

const StarRatingInput = ({ rating, setRating }: { rating: number, setRating: (r: number) => void}) => {
    return (
        <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
                <button key={i} type="button" onClick={() => setRating(i + 1)}>
                    <Star
                        className={cn(
                            "w-7 h-7 cursor-pointer transition-colors",
                            i < rating ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground hover:text-yellow-300'
                        )}
                    />
                </button>
            ))}
        </div>
    );
};

export function MarketplaceFilters({ filters, onFilterChange }: MarketplaceFiltersProps) {
    const [categories, setCategories] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCategories = async () => {
            setLoading(true);
            const fetchedCategories = await getCategories();
            setCategories(fetchedCategories);
            setLoading(false);
        };
        fetchCategories();
    }, []);

    const handleCategoryChange = (categoryName: string, checked: boolean) => {
        onFilterChange(prev => ({
            ...prev,
            categories: checked
                ? [...prev.categories, categoryName]
                : prev.categories.filter(c => c !== categoryName),
        }));
    };

    return (
        <Sheet>
            <SheetTrigger asChild>
                <Button variant="outline" className="h-12 flex-shrink-0">
                    <SlidersHorizontal className="mr-2 h-5 w-5" />
                    Filtros
                </Button>
            </SheetTrigger>
            <SheetContent>
                <SheetHeader>
                    <SheetTitle className="font-headline text-2xl text-primary">Filtrar Produtos</SheetTitle>
                </SheetHeader>
                <div className="py-6 space-y-8">
                    <div className="space-y-4">
                        <Label className="text-lg font-semibold">Categorias</Label>
                        {loading ? (
                             <div className="space-y-2">
                                {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-6 w-full" />)}
                             </div>
                        ) : (
                            <div className="space-y-2">
                            {categories.map(category => (
                                <div key={category.id} className="flex items-center space-x-2">
                                    <Checkbox
                                            id={category.name}
                                            checked={filters.categories.includes(category.name)}
                                            onCheckedChange={(checked) => handleCategoryChange(category.name, !!checked)}
                                    />
                                    <Label htmlFor={category.name} className="font-normal">{category.name}</Label>
                                </div>
                            ))}
                            </div>
                        )}
                    </div>

                    <div className="space-y-4">
                        <Label className="text-lg font-semibold">Preço</Label>
                        <Slider
                            value={filters.priceRange}
                            onValueChange={(value) => onFilterChange(f => ({ ...f, priceRange: value as [number, number] }))}
                            max={500}
                            step={10}
                        />
                        <div className="flex justify-between text-sm text-muted-foreground">
                            <span>R$ {filters.priceRange[0]}</span>
                            <span>R$ {filters.priceRange[1]}</span>
                        </div>
                    </div>

                    <div className="space-y-4">
                         <Label className="text-lg font-semibold">Avaliação Mínima</Label>
                         <StarRatingInput rating={filters.rating} setRating={(r) => onFilterChange(f => ({...f, rating: r}))} />
                    </div>
                    
                    <div className="flex items-center justify-between rounded-lg border p-3 shadow-sm">
                        <div className="space-y-0.5">
                            <Label htmlFor="on-sale-switch" className="text-lg font-semibold flex items-center gap-2">
                                <BadgePercent className="w-5 h-5 text-destructive" />
                                Apenas Ofertas
                            </Label>
                        </div>
                        <Switch
                            id="on-sale-switch"
                            checked={filters.onSale}
                            onCheckedChange={(checked) => onFilterChange(f => ({ ...f, onSale: checked}))}
                        />
                    </div>
                </div>
                 <SheetFooter>
                    <SheetClose asChild>
                        <Button className="w-full">Ver Resultados</Button>
                    </SheetClose>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}
