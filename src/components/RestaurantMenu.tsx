
"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Star, Clock, ShoppingCart } from "lucide-react";
import type { getDictionary } from "@/lib/get-dictionary";
import { MenuItem } from "./MenuItem";
import { Locale } from "@/i18n-config";
import { useCart } from "@/hooks/use-cart.tsx";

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
  const { cart, addItem, updateQuantity } = useCart();
  const t = dictionary.food;

  const handleUpdateCart = (item: { id: string; name: string; price: number }, quantity: number) => {
    const cartItemId = `restaurant-${restaurant.id}-${item.id}`;
    
    const existingItem = cart.items.find(i => i.id === cartItemId);

    if (existingItem) {
        updateQuantity(cartItemId, quantity);
    } else if (quantity > 0) {
        addItem({
            id: cartItemId,
            productId: item.id,
            name: item.name,
            price: item.price,
            quantity: quantity,
            imageUrl: restaurant.image, // Using restaurant image as placeholder
            seller: restaurant.name,
            // In a real app, restaurant would have its own stripe account ID
            sellerStripeAccountId: "acct_1PQ6Q1RqyWJ3s2vP", 
        });
    }
  };

  const total = useMemo(() => {
    return cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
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
