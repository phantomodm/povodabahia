"use client";

import { Lock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import type { getDictionary } from '@/lib/get-dictionary';

type AccessDeniedProps = {
  dictionary: Awaited<ReturnType<typeof getDictionary>>['errors'];
};

export default function AccessDenied({ dictionary }: AccessDeniedProps) {
  if (!dictionary) {
    return null; // or a loading spinner
  }

  const t = dictionary.accessDenied;

  return (
    <div className="flex items-center justify-center h-screen bg-muted/40">
      <Card className="w-full max-w-md mx-4">
        <CardHeader className="text-center">
          <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit">
            <Lock className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-2xl font-headline mt-4">{t.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-muted-foreground">
            {t.description}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
