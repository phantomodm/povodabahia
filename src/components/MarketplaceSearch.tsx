
'use client';

import { useRouter } from "next/navigation";
import { useState, useMemo, useEffect } from "react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import Image from "next/image";
import { Locale } from "@/i18n-config";


export function MarketplaceSearch({ products, lang, dictionary }: { products: any[], lang: Locale, dictionary: any }) {
    const router = useRouter();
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
        setSearch("");
    };
    
    const showResults = search && filteredProducts.length > 0;

    return (
        <div className="w-full relative">
            <Command className="overflow-visible">
                <CommandInput 
                    placeholder={t.searchPlaceholder} 
                    value={search} 
                    onValueChange={setSearch} 
                    className="h-12 text-base"
                />
                {showResults && (
                    <CommandList className="absolute top-full mt-2 w-full rounded-lg border bg-background shadow-lg z-20">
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
                )}
            </Command>
        </div>
    );
}
