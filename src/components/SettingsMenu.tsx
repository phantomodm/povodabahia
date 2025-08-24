
'use client';

import { useLocation } from '@/hooks/use-location';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Settings, Building, Map, Languages } from 'lucide-react';
import { i18n, Locale } from '@/i18n-config';
import { usePathname, useRouter } from 'next/navigation';

export function SettingsMenu() {
  const { displayMode, setUserMode, loading } = useLocation();
  const pathName = usePathname();
  const router = useRouter();

  if (loading) {
    return null;
  }

  const redirectedPathName = (locale: Locale) => {
    if (!pathName) return '/';
    const segments = pathName.split('/');
    segments[1] = locale;
    return segments.join('/');
  };

  const getCurrentLocale = () => {
    if (!pathName) return i18n.defaultLocale;
    const segments = pathName.split('/');
    if (i18n.locales.includes(segments[1] as Locale)) {
      return segments[1] as Locale;
    }
    return i18n.defaultLocale;
  };

  const currentLocale = getCurrentLocale();

  const handleLangChange = (locale: string) => {
    const newPath = redirectedPathName(locale as Locale);
    router.push(newPath);
  };

  const modes = [
    { value: 'local', label: 'Local', icon: Building },
    { value: 'tourist', label: 'Turista', icon: Map },
  ];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="text-nav-foreground hover:bg-nav/50 hover:text-nav-foreground">
          <Settings className="h-6 w-6" />
          <span className="sr-only">Configurações</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Configurações</DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <Languages className="mr-2 h-4 w-4" />
            <span>Idioma ({currentLocale.toUpperCase()})</span>
          </DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent>
              {i18n.locales.map((locale) => (
                <DropdownMenuItem key={locale} onClick={() => handleLangChange(locale)}>
                  {locale.toUpperCase()}
                </DropdownMenuItem>
              ))}
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>

        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
             {displayMode === 'local' ? <Building className="mr-2 h-4 w-4" /> : <Map className="mr-2 h-4 w-4" />}
            <span>Modo: {displayMode === 'local' ? 'Local' : 'Turista'}</span>
          </DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent>
                {modes.map(mode => (
                  <DropdownMenuItem key={mode.value} onClick={() => setUserMode(mode.value as 'local' | 'tourist')}>
                      <mode.icon className="mr-2 h-4 w-4" />
                      <span>{mode.label}</span>
                  </DropdownMenuItem>
                ))}
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>

      </DropdownMenuContent>
    </DropdownMenu>
  );
}
