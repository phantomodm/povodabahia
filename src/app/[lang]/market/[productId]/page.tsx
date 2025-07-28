
'use client';

import Image from "next/image";
import { MainLayout } from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Star, Truck, Shield, Heart, ShoppingCart, MessageSquare, PlusCircle, MinusCircle } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import { getDictionary } from "@/lib/get-dictionary";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

// This becomes a client component to handle state for size selection and fetching data.
type Variant = {
    size: string;
    price: number;
    inventory: number;
    sku: string;
}

export default function ProductPage({ params: { lang, productId } }: { params: { lang: Locale, productId: string }}) {
  const [dictionary, setDictionary] = useState<Awaited<ReturnType<typeof getDictionary>> | null>(null);
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);

  useEffect(() => {
    getDictionary(lang).then(setDictionary);
  }, [lang]);
  
  useEffect(() => {
    if (productId) {
      const fetchProduct = async () => {
        setLoading(true);
        const docRef = doc(db, "products", productId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const productData = { id: docSnap.id, ...docSnap.data() };
          setProduct(productData);
          // Pre-select the first available size from variants
          if (productData.variants && productData.variants.length > 0) {
            setSelectedSize(productData.variants[0].size);
          }
        } else {
          console.log("No such document!");
          // Handle not found case
        }
        setLoading(false);
      };
      fetchProduct();
    }
  }, [productId]);

  if (loading || !dictionary || !product) {
    return (
      <MainLayout lang={lang} dictionary={dictionary! || { nav: {} }}>
        <AppHeader lang={lang} dictionary={dictionary! || {}} showBackButton />
        <div className="space-y-4 p-4">
            <Skeleton className="w-full aspect-square" />
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-24 w-full" />
        </div>
      </MainLayout>
    );
  }

  const t = dictionary.market;

  return (
    <MainLayout lang={lang} dictionary={dictionary}>
      <AppHeader lang={lang} dictionary={dictionary} showBackButton />
      <div>
        <Carousel className="w-full">
          <CarouselContent>
            {[product.imageUrl, ...Array(2).fill("https://placehold.co/600x600")].map((url, index) => (
              <CarouselItem key={index}>
                <Image
                    src={url}
                    alt={product.name}
                    width={600}
                    height={600}
                    className="w-full aspect-square object-cover"
                    data-ai-hint="straw bag"
                />
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="absolute left-4" />
          <CarouselNext className="absolute right-4" />
        </Carousel>

        <div className="p-4 space-y-6">
            <div>
                <h1 className="text-2xl font-bold font-body">{product.name}</h1>
                <div className="flex items-center text-muted-foreground text-sm gap-2 mt-1">
                    <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-yellow-500" />
                        {/* Placeholder for reviews */}
                        <span>4.8 (42 {t.reviews})</span>
                    </div>
                </div>
                 <p className="text-3xl font-bold text-primary mt-2">R$ {Number(product.price).toFixed(2)}</p>
            </div>
            
            {product.variants && product.variants.length > 0 && (
              <div>
                <h2 className="font-bold text-lg mb-2">Tamanho</h2>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((variant: Variant) => (
                    <Button 
                      key={variant.size}
                      variant={selectedSize === variant.size ? "default" : "outline"}
                      onClick={() => setSelectedSize(variant.size)}
                      className={cn(
                        "w-16 h-12 text-base",
                        selectedSize === variant.size && "bg-primary text-primary-foreground"
                      )}
                    >
                      {variant.size}
                    </Button>
                  ))}
                </div>
              </div>
            )}


            <Card>
                <CardContent className="p-4 flex items-center gap-3">
                    <Avatar>
                        <AvatarImage src={"https://i.pravatar.cc/150?u=a042581f4e29026704d"}/>
                        <AvatarFallback>{product.seller.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                        <p className="font-bold">{product.seller}</p>
                        <div className="flex items-center text-xs text-muted-foreground gap-1">
                            <Star className="h-3 w-3 text-yellow-500" />
                            {/* Placeholder */}
                            <span>4.9 (256 {t.ratings})</span>
                        </div>
                    </div>
                    <Button variant="outline" className="ml-auto">{t.viewShop}</Button>
                </CardContent>
            </Card>
            
            <div>
                <h2 className="font-bold text-lg mb-2">{t.descriptionTitle}</h2>
                <p className="text-muted-foreground whitespace-pre-line">{product.description}</p>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 border rounded-md p-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8"><MinusCircle className="h-5 w-5"/></Button>
                  <span className="font-bold text-lg w-8 text-center">1</span>
                  <Button variant="ghost" size="icon" className="h-8 w-8"><PlusCircle className="h-5 w-5"/></Button>
              </div>
              <Button className="flex-grow h-12 text-lg bg-accent hover:bg-accent/90">
                <ShoppingCart className="mr-2 h-6 w-6" />
                {t.addToCart}
              </Button>
            </div>
        </div>
      </div>
      <div className="fixed bottom-16 left-0 right-0 p-2 bg-background/80 backdrop-blur-sm border-t flex gap-2">
            <Button variant="outline" size="icon" className="h-12 w-12"><Heart/></Button>
            <Button variant="outline" className="flex-grow h-12"><MessageSquare className="mr-2"/> {t.chatWithSeller}</Button>
      </div>
    </MainLayout>
  );
}
