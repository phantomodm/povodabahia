'use client'

import { usePathname, useRouter } from 'next/navigation'
import { i18n, Locale } from '@/i18n-config'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Languages } from 'lucide-react'

export default function LocaleSwitcher() {
  const pathName = usePathname()
  const router = useRouter()

  const redirectedPathName = (locale: Locale) => {
    if (!pathName) return '/'
    const segments = pathName.split('/')
    segments[1] = locale
    return segments.join('/')
  }

  const getCurrentLocale = () => {
    if (!pathName) return i18n.defaultLocale;
    const segments = pathName.split('/');
    if (i18n.locales.includes(segments[1] as Locale)) {
      return segments[1] as Locale;
    }
    return i18n.defaultLocale;
  }
  
  const currentLocale = getCurrentLocale();

  const handleValueChange = (locale: string) => {
    router.push(redirectedPathName(locale as Locale));
  };

  return (
    <Select value={currentLocale} onValueChange={handleValueChange}>
      <SelectTrigger>
        <Languages className="h-6 w-6" />
      </SelectTrigger>
      <SelectContent>
        {i18n.locales.map((locale) => {
          return (
            <SelectItem key={locale} value={locale}>
              {locale.toUpperCase()}
            </SelectItem>
          )
        })}
      </SelectContent>
    </Select>
  )
}
