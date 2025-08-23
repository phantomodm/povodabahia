

'use client';

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Star, Truck, Shield, Heart, ShoppingCart, MessageSquare, PlusCircle, MinusCircle, Check, Send, BadgePercent, CheckCircle, XCircle } from "lucide-react";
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
import { useAuth } from "@/hooks/use-auth";
import { trackUserActivity } from "@/app/actions/tracking";
import { useCart, CartItem } from "@/hooks/use-cart";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "@/components/ui/textarea";
import { createReview } from "@/app/actions/reviews";
import { Badge } from "./ui/badge";
import { ShippingCalculator } from "./ShippingCalculator";
import { sanitizeAndLinkify } from "@/lib/sanitize";
import { Label } from "./ui/label";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import Script from "next/script";

type ProductOption = {
  name: string;
  presentation: 'radio' | 'color-swatch';
  values: string[];
}

type Variant = {
  price: number;
  inventory: number;
  sku: string;
  options: Record<string, string>;
}

type Review = {
  id: string;
  authorName: string;
  authorAvatar: string;
  rating: number;
  comment: string;
  createdAt: any; // Firestore timestamp
}


const StarRating = ({ rating, size = "md" }: { rating: number, size?: "sm" | "md" | "lg" }) => {
    const starClasses = {
        sm: "w-4 h-4",
        md: "w-5 h-5",
        lg: "w-6 h-6",
    }
    return (
        <div className="flex items-center gap-0.5">
            {[...Array(5)].map((_, i) => (
                <Star
                    key={i}
                    className={cn(
                        starClasses[size],
                        i < Math.round(rating) ? 'text-yellow-500 fill-yellow-500' : 'text-muted-foreground'
                    )}
                />
            ))}
        </div>
    );
};

const ReviewForm = ({ productId }: { productId: string }) => {
    const { user } = useAuth();
    const [rating, setRating] = useState(0);
    const { toast } = useToast();

    if (!user) {
        return <p className="text-sm text-muted-foreground">Você precisa estar logado para deixar uma avaliação.</p>
    }

    const handleFormSubmit = async (formData: FormData) => {
        if (rating === 0) {
            toast({ title: "Por favor, selecione uma nota.", variant: "destructive" });
            return;
        }
        formData.append('rating', rating.toString());
        const result = await createReview(formData);
        if (result.error) {
            toast({ title: "Erro ao avaliar", description: result.error, variant: "destructive" });
        } else {
            toast({ title: "Avaliação enviada!", description: "Obrigado pelo seu feedback." });
            // Ideally, you'd reset the form here, but revalidation will handle UI updates
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Deixe sua Avaliação</CardTitle>
            </CardHeader>
            <CardContent>
                <form action={handleFormSubmit} className="space-y-4">
                    <input type="hidden" name="productId" value={productId} />
                    <div className="flex items-center gap-2">
                        <p className="font-semibold">Sua nota:</p>
                        <div className="flex">
                            {[...Array(5)].map((_, i) => (
                                <button key={i} type="button" onClick={() => setRating(i + 1)}>
                                    <Star className={cn("w-6 h-6", i < rating ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground')}/>
                                </button>
                            ))}
                        </div>
                    </div>
                    <Textarea name="comment" placeholder="Escreva seu comentário aqui..." rows={4} />
                    <Button type="submit" className="bg-accent hover:bg-accent/90">
                        <Send className="mr-2 h-4 w-4" />
                        Enviar Avaliação
                    </Button>
                </form>
            </CardContent>
        </Card>
    )
}

const renderOptionSelector = (
  option: ProductOption,
  selectedOptions: Record<string, string>,
  handleOptionSelect: (optionName: string, value: string) => void
) => {
  const selectedValue = selectedOptions[option.name];
  const isColor = option.presentation === 'color-swatch';

  return (
    <div key={option.name}>
        <Label className="font-bold text-lg mb-2 block">{option.name}</Label>
        <RadioGroup
            value={selectedValue}
            onValueChange={(value) => handleOptionSelect(option.name, value)}
            className="flex flex-wrap gap-2"
        >
          {option.values.map((value) => (
            <Label
              key={value}
              htmlFor={`${option.name}-${value}`}
              className={cn(
                  "border rounded-md has-[:checked]:border-primary has-[:checked]:ring-2 has-[:checked]:ring-primary/50 cursor-pointer transition-all",
                  isColor ? 'p-0.5' : 'p-3'
              )}
            >
              <RadioGroupItem value={value} id={`${option.name}-${value}`} className="sr-only" />
              {isColor ? (
                <div
                  className="w-10 h-10 rounded-md"
                  style={{ backgroundColor: value }}
                  aria-label={value}
                />
              ) : (
                <span className="font-semibold">{value}</span>
              )}
            </Label>
          ))}
        </RadioGroup>
    </div>
  );
};

export function ProductDetailClient({ lang, productId, dictionary }: { lang: Locale, productId: string, dictionary: Awaited<ReturnType<typeof getDictionary>> }) {
  const [product, setProduct] = useState<any>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const { user } = useAuth();
  const { addItem } = useCart();
  const { toast } = useToast();

  useEffect(() => {
    if (productId) {
      const fetchProductAndReviews = async () => {
        setLoading(true);
        const docRef = doc(db, "products", productId);
        const productSnap = await getDoc(docRef);

        if (productSnap.exists()) {
          const productData = { id: productSnap.id, ...productSnap.data() };
          setProduct(productData);

          if (productData.options) {
            const initialSelections: Record<string, string> = {};
            productData.options.forEach((option: ProductOption) => {
              if(option.values.length > 0){
                initialSelections[option.name] = option.values[0];
              }
            });
            setSelectedOptions(initialSelections);
          }

          if (user) {
              trackUserActivity(user.uid, "VIEW_PRODUCT", {
                  productId: productSnap.id,
                  productName: productData.name,
                  productCategory: productData.category
              });
          }

          // Fetch reviews
          const reviewsQuery = query(collection(db, "products", productId, "reviews"), orderBy("createdAt", "desc"), limit(10));
          const reviewsSnap = await getDocs(reviewsQuery);
          const fetchedReviews = reviewsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Review));
          setReviews(fetchedReviews);


        } else {
          console.log("No such document!");
        }
        setLoading(false);
      };
      fetchProductAndReviews();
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

  const isCurrentlyOnSale = useMemo(() => {
    if (!product?.onSale || !product.salePrice) return false;
    // In a real app, you'd also check saleDateStart and saleDateEnd against the current date.
    // For this prototype, we'll just check if onSale is true.
    return true;
  }, [product]);

  const handleAddToCart = () => {
      if (!product || !selectedVariant) return;
      if (selectedVariant.inventory === 0) {
           toast({
              title: "Produto Esgotado",
              description: "Esta variação do produto não está mais disponível em estoque.",
              variant: "destructive"
          });
          return;
      }

      const priceToUse = isCurrentlyOnSale ? product.salePrice : selectedVariant.price;

      const itemToAdd: CartItem = {
          id: `${product.id}-${selectedVariant.sku}`,
          productId: product.id,
          name: product.name,
          price: priceToUse,
          quantity: quantity,
          imageUrl: product.imageUrl,
          variant: selectedVariant.options,
          seller: product.seller,
          sellerStripeAccountId: product.sellerStripeAccountId
      };

      addItem(itemToAdd);
      toast({
          title: "Produto Adicionado!",
          description: `${quantity}x ${product.name} foi adicionado ao seu carrinho.`,
      })
  }

  const generateProductJsonLd = () => {
      if (!product) return null;
      const priceToUse = isCurrentlyOnSale ? product.salePrice : selectedVariant?.price || product.price;

      const data = {
          "@context": "https://schema.org",
          "@type": "Product",
          "name": product.name,
          "image": product.imageUrl,
          "description": product.description,
          "sku": selectedVariant?.sku || product.id,
          "offers": {
              "@type": "Offer",
              "url": typeof window !== "undefined" ? window.location.href : "",
              "priceCurrency": "BRL",
              "price": priceToUse.toFixed(2),
              "availability": selectedVariant?.inventory > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
              "seller": {
                  "@type": "Organization",
                  "name": product.seller
              }
          },
          ...(product.ratingCount > 0 && {
              "aggregateRating": {
                  "@type": "AggregateRating",
                  "ratingValue": product.averageRating.toFixed(1),
                  "reviewCount": product.ratingCount
              }
          })
      };
      return JSON.stringify(data);
  };


  if (loading) {
    return (
        <div className="space-y-4 p-4">
            <Skeleton className="w-full aspect-square" />
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-24 w-full" />
        </div>
    );
  }

  if (!product) {
      return (
            <div className="p-4 text-center">
                <p>Produto não encontrado.</p>
            </div>
      )
  }

  const t = dictionary.market;
  const originalPrice = selectedVariant?.price || product.price;
  const salePrice = product.salePrice;
  const savingsAmount = isCurrentlyOnSale ? originalPrice - salePrice : 0;
  const savingsPercentage = isCurrentlyOnSale ? (savingsAmount / originalPrice) * 100 : 0;

  return (
    <div>
        {product && (
            <Script
                id="product-jsonld"
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: generateProductJsonLd()! }}
            />
        )}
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
                {isCurrentlyOnSale && <Badge variant="destructive" className="mb-2">OFERTA</Badge>}
                <h1 className="text-2xl font-bold font-body" dangerouslySetInnerHTML={{ __html: product.name }}></h1>
                <div className="flex items-center text-muted-foreground text-sm gap-2 mt-1">
                    <div className="flex items-center gap-1">
                       <StarRating rating={product.averageRating} size="sm" />
                       <span className="ml-1">({product.ratingCount || 0} {t.reviews})</span>
                    </div>
                </div>
                 <div className="mt-2 flex items-baseline gap-2">
                    <p className={cn(
                        "font-bold text-primary",
                        isCurrentlyOnSale ? "text-3xl" : "text-3xl"
                    )}>
                        R$ {Number(isCurrentlyOnSale ? product.salePrice : selectedVariant?.price || product.price).toFixed(2)}
                    </p>
                    {isCurrentlyOnSale && (
                        <p className="text-lg font-medium text-muted-foreground line-through">
                             R$ {Number(selectedVariant?.price || product.price).toFixed(2)}
                        </p>
                    )}
                 </div>
                 {isCurrentlyOnSale && (
                    <div className="mt-2 text-sm font-semibold text-green-600 bg-green-500/10 p-2 rounded-md inline-flex items-center gap-2">
                        <BadgePercent className="w-4 h-4"/>
                        <span>Você economiza R$ {savingsAmount.toFixed(2)} ({savingsPercentage.toFixed(0)}%)!</span>
                    </div>
                 )}
            </div>

            {product.options?.map((option: ProductOption) =>
              renderOptionSelector(option, selectedOptions, handleOptionSelect)
            )}

            {selectedVariant && (
                <div className={cn(
                    "flex items-center gap-2 text-sm font-semibold rounded-md p-2",
                    selectedVariant.inventory > 0 ? "text-green-600 bg-green-500/10" : "text-red-600 bg-red-500/10"
                )}>
                    {selectedVariant.inventory > 0 ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                    <span>{selectedVariant.inventory > 0 ? `${selectedVariant.inventory} em estoque` : "Esgotado"}</span>
                </div>
            )}


            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 border rounded-md p-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setQuantity(q => Math.max(1, q-1))}><MinusCircle className="h-5 w-5"/></Button>
                  <span className="font-bold text-lg w-8 text-center">{quantity}</span>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setQuantity(q => q+1)}><PlusCircle className="h-5 w-5"/></Button>
              </div>
              <Button className="flex-grow h-12 text-lg bg-accent hover:bg-accent/90" disabled={!selectedVariant || selectedVariant.inventory === 0} onClick={handleAddToCart}>
                <ShoppingCart className="mr-2 h-6 w-6" />
                {selectedVariant ? (selectedVariant.inventory > 0 ? t.addToCart : "Esgotado") : "Selecione uma opção"}
              </Button>
            </div>

            <ShippingCalculator />

            <div>
                <h2 className="font-bold text-lg mb-2">{t.descriptionTitle}</h2>
                <p className="text-muted-foreground whitespace-pre-line" dangerouslySetInnerHTML={{ __html: product.description }}></p>
            </div>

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

            <div className="space-y-4">
                <h2 className="font-bold text-lg">Avaliações ({product.ratingCount || 0})</h2>
                {reviews.length > 0 ? (
                    reviews.map(review => (
                        <Card key={review.id}>
                            <CardContent className="p-4">
                                <div className="flex items-center gap-3 mb-2">
                                    <Avatar className="h-8 w-8">
                                        <AvatarImage src={review.authorAvatar} />
                                        <AvatarFallback>{review.authorName.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <p className="font-semibold">{review.authorName}</p>
                                    <div className="ml-auto">
                                        <StarRating rating={review.rating} size="sm" />
                                    </div>
                                </div>
                                <p className="text-muted-foreground text-sm" dangerouslySetInnerHTML={{ __html: sanitizeAndLinkify(review.comment) }}></p>
                            </CardContent>
                        </Card>
                    ))
                ) : (
                    <p className="text-sm text-muted-foreground">Este produto ainda não tem avaliações.</p>
                )}
            </div>

            <ReviewForm productId={productId} />

        </div>
      <div className="pb-20"></div>
    </div>
  );
}
