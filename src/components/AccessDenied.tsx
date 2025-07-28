"use client";

import { Lock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { getDictionary } from '@/lib/get-dictionary';
import { Locale } from '@/i18n-config';
import { useEffect, useState } from 'react';

type AccessDeniedProps = {
  lang: Locale;
};

export default function AccessDenied({ lang }: AccessDeniedProps) {
  const [dictionary, setDictionary] = useState<any>(null);

  useEffect(() => {
    const fetchDictionary = async () => {
      const dict = await getDictionary(lang);
      setDictionary(dict);
    };
    fetchDictionary();
  }, [lang]);
  
  if (!dictionary) {
    return null; // or a loading spinner
  }

  const t = dictionary.errors;

  return (
    <div className="flex items-center justify-center h-screen bg-muted/40">
      <Card className="w-full max-w-md mx-4">
        <CardHeader className="text-center">
          <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit">
            <Lock className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-2xl font-headline mt-4">{t.accessDenied.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-muted-foreground">
            {t.accessDenied.description}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
