
'use client';

import Image from "next/image";
import { MainLayout } from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Star, Truck, Shield, Heart, ShoppingCart, MessageSquare, PlusCircle, MinusCircle, Check, Send } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import type { getDictionary } from "@/lib/get-dictionary";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { useEffect, useState, useMemo } from "react";
import { db } from "@/lib/firebase";
import { doc, getDoc, collection, getDocs, query, orderBy, limit } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { sanitizeAndLinkify } from "@/lib/sanitize";


// This is the Server Component that fetches data.
export default async function ProductDetailPage({ params: { lang, productId } }: { params: { lang: Locale, productId: string }}) {
    const dictionary = await getDictionary(lang);
    
    // Sanitize the product ID from the route parameter
    const sanitizedProductId = sanitizeAndLinkify(productId);
    
    return (
        <ProductDetailClient
            lang={lang}
            productId={sanitizedProductId}
            dictionary={dictionary}
        />
    );
}
