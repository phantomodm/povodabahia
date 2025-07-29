
"use client";

import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { MapPin, CreditCard, ShoppingBag, MoreHorizontal, Trash2 } from "lucide-react";
import type { getDictionary } from "@/lib/get-dictionary";
import { Badge } from "./ui/badge";
import { useCart } from "@/hooks/use-cart.tsx";
import type { CartItem, Cart } from "@/hooks/use-cart.tsx";
import Image from "next/image";

type CheckoutProps = {
  cart: Cart;
  dictionary: Awaited<ReturnType<typeof getDictionary>>;
}

export function Checkout({ cart, dictionary }: CheckoutProps) {
  const t = dictionary.checkout;
  const { removeItem } = useCart();
  
  const subtotal = useMemo(() => {
    return cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [cart.items]);

  const total = useMemo(() => {
      return subtotal + cart.deliveryFee;
  }, [subtotal, cart.deliveryFee]);

  const formatCurrency = (value: number) => {
    return `R$ ${value.toFixed(2).replace('.', ',')}`;
  }

  return (
    <div className="p-4 space-y-4">
      <h1 className="text-3xl font-headline text-primary">{t.title}</h1>
      
      <Card>
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            {t.deliveryAddress}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="font-bold">Casa</p>
          <p className="text-muted-foreground">Rua das Flores, 123, Pelourinho</p>
          <Button variant="outline" size="sm" className="mt-2">{t.changeAddress}</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <ShoppingBag className="w-5 h-5" />
            {t.orderSummary}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {cart.items.map(item => (
            <div key={item.id} className="flex justify-between items-center text-sm">
                <div className="flex items-center gap-3">
                    <Image 
                        src={item.imageUrl || "https://placehold.co/100x100"}
                        alt={item.name}
                        width={64}
                        height={64}
                        className="w-16 h-16 object-cover rounded-md border"
                    />
                    <div>
                        <p className="font-bold">{item.name}</p>
                        <p className="text-muted-foreground">{item.quantity} x {formatCurrency(item.price)}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <p className="font-mono">{formatCurrency(item.price * item.quantity)}</p>
                    <Button variant="ghost" size="icon" onClick={() => removeItem(item.id)}>
                        <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                </div>
            </div>
          ))}
          <Separator />
          <div className="flex justify-between items-center text-sm">
            <p className="text-muted-foreground">{t.subtotal}</p>
            <p className="font-mono">{formatCurrency(subtotal)}</p>
          </div>
          <div className="flex justify-between items-center text-sm">
            <p className="text-muted-foreground">{t.deliveryFee}</p>
            <p className="font-mono">{formatCurrency(cart.deliveryFee)}</p>
          </div>
           <Separator />
           <div className="flex justify-between items-center font-bold text-lg">
            <p>{t.total}</p>
            <p className="font-mono">{formatCurrency(total)}</p>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
             <CreditCard className="w-5 h-5" />
            {t.paymentMethod}
          </CardTitle>
        </CardHeader>
        <CardContent>
            <div className="flex items-center justify-between p-3 rounded-lg border bg-secondary/30">
                <div>
                    <p className="font-bold">{t.povoPay.title}</p>
                    <p className="text-sm text-muted-foreground">{t.povoPay.balance}</p>
                </div>
                <MoreHorizontal className="w-5 h-5 text-muted-foreground" />
            </div>
        </CardContent>
      </Card>

      <div className="pb-20"></div>

      <div className="fixed bottom-16 left-0 right-0 p-4 bg-background border-t">
        <Button className="w-full h-12 text-lg bg-accent hover:bg-accent/90">
            {t.placeOrder}
        </Button>
      </div>

    </div>
  );
}
