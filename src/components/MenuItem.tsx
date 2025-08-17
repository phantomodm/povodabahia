
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PlusCircle, MinusCircle } from "lucide-react";
import { useCart } from "@/hooks/use-cart.tsx";

type Item = {
  id: string;
  name: string;
  description: string;
  price: number;
}

type MenuItemProps = {
  item: Item;
  onUpdateCart: (item: {id: string; name: string; price: number}, quantity: number) => void;
  formatCurrency: (value: number) => string;
}

export function MenuItem({ item, onUpdateCart, formatCurrency }: MenuItemProps) {
  const [quantity, setQuantity] = useState(0);
  const { cart } = useCart();
  
  // This effect syncs the local quantity state with the global cart state
  useEffect(() => {
      const cartItem = cart.items.find(i => i.productId === item.id);
      setQuantity(cartItem ? cartItem.quantity : 0);
  }, [cart.items, item.id]);


  const handleIncrement = () => {
    const newQuantity = quantity + 1;
    setQuantity(newQuantity);
    onUpdateCart(item, newQuantity);
  };

  const handleDecrement = () => {
    if (quantity > 0) {
      const newQuantity = quantity - 1;
      setQuantity(newQuantity);
      onUpdateCart(item, newQuantity);
    }
  };

  return (
    <Card>
      <CardContent className="p-4 flex items-center justify-between">
        <div className="flex-grow">
          <p className="font-bold">{item.name}</p>
          <p className="text-sm text-muted-foreground">{item.description}</p>
          <p className="font-bold text-primary mt-1">{formatCurrency(item.price)}</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={handleDecrement} disabled={quantity === 0}>
            <MinusCircle className="h-5 w-5" />
          </Button>
          <span className="font-bold text-lg w-5 text-center">{quantity}</span>
          <Button variant="ghost" size="icon" onClick={handleIncrement}>
            <PlusCircle className="h-5 w-5" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
