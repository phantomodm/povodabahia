
"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Star, Clock, ShoppingCart } from "lucide-react";
import type { getDictionary } from "@/lib/get-dictionary";
import { MenuItem, CartItem } from "./MenuItem";
import { Locale } from "@/i18n-config";

type Restaurant = {
  id: string;
  name: string;
  cuisine: string;
  rating: number;
  deliveryTime: string;
  image: string;
  hint: string;
  menu: {
    id: string;
    category: string;
    items: {
      id: string;
      name: string;
      description: string;
      price: number;
    }[];
  }[];
};

type RestaurantMenuProps = {
  restaurant: Restaurant;
  dictionary: Awaited<ReturnType<typeof getDictionary>>;
  lang: Locale;
}

export function RestaurantMenu({ restaurant, dictionary, lang }: RestaurantMenuProps) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const t = dictionary.food;

  const handleUpdateCart = (item: { id: string; name: string; price: number }, quantity: number) => {
    setCart(prevCart => {
      const existingItemIndex = prevCart.findIndex(cartItem => cartItem.id === item.id);
      
      if (quantity <= 0) {
        if (existingItemIndex !== -1) {
          return prevCart.filter(cartItem => cartItem.id !== item.id);
        }
        return prevCart;
      }
      
      if (existingItemIndex !== -1) {
        const newCart = [...prevCart];
        newCart[existingItemIndex] = { ...newCart[existingItemIndex], quantity };
        return newCart;
      } else {
        return [...prevCart, { ...item, quantity }];
      }
    });
  };

  const total = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [cart]);

  const formatCurrency = (value: number) => {
    return `R$ ${value.toFixed(2).replace('.', ',')}`;
  }

  return (
     <div>
        <div className="relative">
            <Image
                src={restaurant.image}
                alt={restaurant.name}
                width={1200}
                height={400}
                className="w-full h-48 object-cover"
                data-ai-hint={restaurant.hint}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
        </div>
        <div className="p-4 -mt-12">
            <Card className="p-4">
                <h1 className="text-3xl font-headline text-primary">{restaurant.name}</h1>
                <div className="flex items-center text-muted-foreground text-sm gap-4 mt-1">
                    <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-yellow-500" />
                        <span>{restaurant.rating}</span>
                    </div>
                    <span>•</span>
                    <span>{restaurant.cuisine}</span>
                    <span>•</span>
                    <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        <span>{restaurant.deliveryTime}</span>
                    </div>
                </div>
            </Card>
        </div>

        <div className="p-4 pt-0 space-y-6">
            {restaurant.menu.map(category => (
                <div key={category.id}>
                    <h2 className="text-2xl font-headline mb-4">{category.category}</h2>
                    <div className="space-y-4">
                        {category.items.map(item => (
                            <MenuItem 
                              key={item.id} 
                              item={item} 
                              onUpdateCart={handleUpdateCart}
                              formatCurrency={formatCurrency}
                            />
                        ))}
                    </div>
                </div>
            ))}
        </div>
        {total > 0 && (
            <div className="fixed bottom-16 left-0 right-0 p-4 bg-background border-t">
                <Link href={`/${lang}/checkout`} className="w-full">
                    <Button className="w-full h-12 text-lg bg-accent hover:bg-accent/90">
                        <ShoppingCart className="mr-2 h-6 w-6" />
                        {t.viewCart} ({formatCurrency(total)})
                    </Button>
                </Link>
            </div>
        )}
      </div>
  )
}
