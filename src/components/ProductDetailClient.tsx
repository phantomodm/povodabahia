
'use client';

import Image from "next/image";
import { MainLayout } from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Star, Truck, Shield, Heart, ShoppingCart, MessageSquare, PlusCircle, MinusCircle, Check } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { Locale } from "@/i18n-config";
import type { getDictionary } from "@/lib/get-dictionary";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { useEffect, useState, useMemo } from "react";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { trackUserActivity } from "@/app/actions/tracking";
import { useCart, CartItem } from "@/hooks/use-cart.tsx";
import { useToast } from "@/hooks/use-toast";

type ProductOption = {
  name: string;
  values: string[];
}

type Variant = {
  price: number;
  inventory: number;
  sku: string;
  options: Record<string, string>;
}

const renderOptionSelector = (
  option: ProductOption,
  selectedOptions: Record<string, string>,
  handleOptionSelect: (optionName: string, value: string) => void
) => {
  const selectedValue = selectedOptions[option.name];

  if (option.name === "Color") {
    return (
      <div key={option.name}>
        <h2 className="font-bold text-lg mb-2">{option.name}</h2>
        <div className="flex flex-wrap gap-2">
          {option.values.map((value) => (
            <button
              key={value}
              onClick={() => handleOptionSelect(option.name, value)}
              className={cn(
                "w-10 h-10 rounded-full border-2 transition-transform duration-200 transform hover:scale-110",
                selectedValue === value ? "border-primary scale-110" : "border-transparent"
              )}
              style={{ backgroundColor: value }}
              aria-label={`Select color ${value}`}
            >
              {selectedValue === value && <Check className="w-6 h-6 text-white mix-blend-difference" />}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Default to buttons for other options like 'Size'
  return (
    <div key={option.name}>
      <h2 className="font-bold text-lg mb-2">{option.name}</h2>
      <div className="flex flex-wrap gap-2">
        {option.values.map((value) => (
          <Button
            key={value}
            variant={selectedValue === value ? "default" : "outline"}
            onClick={() => handleOptionSelect(option.name, value)}
            className={cn(
              "text-base",
              selectedValue === value && "bg-primary text-primary-foreground"
            )}
          >
            {value}
          </Button>
        ))}
      </div>
    </div>
  );
};

export function ProductDetailClient({ lang, productId, dictionary }: { lang: Locale, productId: string, dictionary: Awaited<ReturnType<typeof getDictionary>> }) {
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const { user } = useAuth();
  const { addItem } = useCart();
  const { toast } = useToast();
  
  useEffect(() => {
    if (productId) {
      const fetchProduct = async () => {
        setLoading(true);
        const docRef = doc(db, "products", productId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const productData = { id: docSnap.id, ...docSnap.data() };
          setProduct(productData);
          
          if (productData.options) {
            const initialSelections: Record<string, string> = {};
            productData.options.forEach((option: ProductOption) => {
              initialSelections[option.name] = option.values[0];
            });
            setSelectedOptions(initialSelections);
          }
          
          if (user) {
              trackUserActivity(user.uid, "VIEW_PRODUCT", { 
                  productId: docSnap.id,
                  productName: productData.name,
                  productCategory: productData.category
              });
          }

        } else {
          console.log("No such document!");
        }
        setLoading(false);
      };
      fetchProduct();
    }
  }, [productId, user]);

  const handleOptionSelect = (optionName: string, value: string) => {
    setSelectedOptions(prev => ({ ...prev, [optionName]: value }));
  };
  
  const selectedVariant = useMemo<Variant | undefined>(() => {
    if (!product?.variants) return undefined;
    
    return product.variants.find((variant: Variant) => {
      return Object.entries(selectedOptions).every(
        ([key, value]) => variant.options[key] === value
      );
    });

  }, [product, selectedOptions]);

  const handleAddToCart = () => {
      if (!product || !selectedVariant) return;

      const itemToAdd: CartItem = {
          id: `${product.id}-${selectedVariant.sku}`,
          productId: product.id,
          name: product.name,
          price: selectedVariant.price,
          quantity: quantity,
          imageUrl: product.imageUrl,
          variant: selectedVariant.options,
      };

      addItem(itemToAdd);
      toast({
          title: "Produto Adicionado!",
          description: `${quantity}x ${product.name} foi adicionado ao seu carrinho.`,
      })
  }


  if (loading) {
    return (
      <MainLayout lang={lang} dictionary={dictionary}>
        <AppHeader lang={lang} dictionary={dictionary} showBackButton />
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

  if (!product) {
      return (
        <MainLayout lang={lang} dictionary={dictionary}>
            <AppHeader lang={lang} dictionary={dictionary} showBackButton />
            <div className="p-4 text-center">
                <p>Produto não encontrado.</p>
            </div>
        </MainLayout>
      )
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
                        <span>4.8 (42 {t.reviews})</span>
                    </div>
                </div>
                 <p className="text-3xl font-bold text-primary mt-2">R$ {Number(selectedVariant?.price || product.price).toFixed(2)}</p>
            </div>
            
            {product.options?.map((option: ProductOption) =>
              renderOptionSelector(option, selectedOptions, handleOptionSelect)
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
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setQuantity(q => Math.max(1, q-1))}><MinusCircle className="h-5 w-5"/></Button>
                  <span className="font-bold text-lg w-8 text-center">{quantity}</span>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setQuantity(q => q+1)}><PlusCircle className="h-5 w-5"/></Button>
              </div>
              <Button className="flex-grow h-12 text-lg bg-accent hover:bg-accent/90" disabled={!selectedVariant} onClick={handleAddToCart}>
                <ShoppingCart className="mr-2 h-6 w-6" />
                {selectedVariant ? t.addToCart : "Selecione uma opção"}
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
