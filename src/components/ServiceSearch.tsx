
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Search } from 'lucide-react';
import { Locale } from '@/i18n-config';

interface ServiceSearchProps {
    lang: Locale;
    searchPlaceholder: string;
}

export function ServiceSearch({ lang, searchPlaceholder }: ServiceSearchProps) {
    const [query, setQuery] = useState('');
    const router = useRouter();

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (query.trim()) {
            router.push(`/${lang}/services/search?query=${encodeURIComponent(query)}`);
        }
    };

    return (
        <form onSubmit={handleSearch} className="flex gap-2 w-full">
            <div className="relative flex-grow">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={searchPlaceholder}
                    className="pl-10 h-14 text-lg"
                    aria-label="Buscar por serviços ou profissionais"
                />
            </div>
            <Button type="submit" className="h-14">Buscar</Button>
        </form>
    );
}
