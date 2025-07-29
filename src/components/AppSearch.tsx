
'use client';

import { useEffect, useState, useTransition, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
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
import { Search, Store, Newspaper } from "lucide-react";
import Image from "next/image";
import { appSearch } from "@/app/actions/search";
import { Locale } from "@/i18n-config";
import { debounce } from "lodash";

const ICONS_BY_TYPE = {
    product: <Store className="h-5 w-5 text-muted-foreground" />,
    report: <Newspaper className="h-5 w-5 text-muted-foreground" />,
    default: <Search className="h-5 w-5 text-muted-foreground" />,
}

const getLinkByType = (item: any, lang: Locale) => {
    switch (item.type) {
        case 'product':
            return `/${lang}/market/${item.id}`;
        case 'report':
            return `/${lang}/journalism`; // In future, would link to a detail page
        default:
            return `/${lang}/`;
    }
}

export function AppSearch({ lang, dictionary }: { lang: Locale, dictionary: any }) {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");
    const [isPending, startTransition] = useTransition();
    const [results, setResults] = useState<any[]>([]);
    
    const t = dictionary.home;

    const debouncedSearch = useCallback(
        debounce((query: string) => {
            if (query.length > 1) {
                startTransition(async () => {
                    const res = await appSearch(query);
                    setResults(res);
                });
            } else {
                setResults([]);
            }
        }, 300),
        []
    );

    useEffect(() => {
        debouncedSearch(search);
        return () => debouncedSearch.cancel();
    }, [search, debouncedSearch]);


    const handleSelect = (item: any) => {
        const href = getLinkByType(item, lang);
        router.push(href);
        setOpen(false);
    };

    return (
        <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
             <Popover open={open && results.length > 0} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Input
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            if(!open) setOpen(true);
                        }}
                        placeholder={t.searchPlaceholder}
                        className="pl-10 h-12 text-base"
                    />
                </PopoverTrigger>
                <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
                    <Command>
                        <CommandList>
                            <CommandEmpty>Nenhum resultado encontrado.</CommandEmpty>
                            <CommandGroup>
                                {results.map((item) => {
                                    const icon = ICONS_BY_TYPE[item.type as keyof typeof ICONS_BY_TYPE] || ICONS_BY_TYPE.default;
                                    const title = item.name || item.title || "Resultado";

                                    return (
                                        <CommandItem
                                            key={`${item.type}-${item.id}`}
                                            value={title}
                                            onSelect={() => handleSelect(item)}
                                        >
                                            <div className="flex items-center gap-3">
                                                {item.imageUrl ? (
                                                    <Image
                                                        src={item.imageUrl}
                                                        alt={title}
                                                        width={32}
                                                        height={32}
                                                        className="w-8 h-8 object-cover rounded-sm"
                                                    />
                                                ) : (
                                                    icon
                                                )}
                                                <span>{title}</span>
                                                <span className="ml-auto text-xs bg-muted text-muted-foreground px-1.5 py-0.5 rounded-sm">{item.type}</span>
                                            </div>
                                        </CommandItem>
                                    )
                                })}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>
        </div>
    );
}
