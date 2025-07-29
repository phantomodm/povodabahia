
'use client';

import { useRouter } from "next/navigation";
import { useState, useMemo } from "react";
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
import { Input } from "./ui/input";
import Image from "next/image";
import { Search } from "lucide-react";
import { Locale } from "@/i18n-config";


export function MarketplaceSearch({ products, lang, dictionary }: { products: any[], lang: Locale, dictionary: any }) {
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
