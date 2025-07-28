'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { i18n, Locale } from '@/i18n-config'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Languages } from 'lucide-react'
import { Button } from './ui/button'

export default function LocaleSwitcher() {
  const pathName = usePathname()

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

  return (
    <Select value={currentLocale} onValueChange={(value) => {
      // This will be handled by the Link, but we can use router if needed
    }}>
      <SelectTrigger className="w-auto h-10 px-2.5 border-0 bg-transparent">
        <SelectValue asChild>
            <Button variant="ghost" size="icon">
                <Languages className="h-6 w-6" />
            </Button>
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {i18n.locales.map((locale) => {
          return (
            <Link href={redirectedPathName(locale)} key={locale}>
              <SelectItem value={locale}>
                {locale.toUpperCase()}
              </SelectItem>
            </Link>
          )
        })}
      </SelectContent>
    </Select>
  )
}
