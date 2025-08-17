
'use client';

import { FormEvent, useState, useTransition } from 'react';
import {
  PaymentElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import { Button } from './ui/button';
import { LoaderCircle } from 'lucide-react';
import { useCart, Cart } from '@/hooks/use-cart';
import { getDictionary } from '@/lib/get-dictionary';
import { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Separator } from './ui/separator';
import { ShoppingBag, MapPin, Trash2, CheckCircle } from 'lucide-react';
import Image from 'next/image';
import { createOrder } from '@/app/actions/orders';

type StripeCheckoutFormProps = {
  cart?: Cart;
  dictionary: Awaited<ReturnType<typeof getDictionary>>;
  isSubscription?: boolean;
  isService?: boolean;
  serviceRequestId?: string;
  totalAmount?: number;
};

export function StripeCheckoutForm({ cart, dictionary, isSubscription = false, isService = false, serviceRequestId, totalAmount = 0 }: StripeCheckoutFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const { cart: cartData, removeItem, clearCart } = useCart();

  const [message, setMessage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSucceeded, setPaymentSucceeded] = useState(false);
  
  const t = dictionary.checkout;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/`,
      },
      redirect: 'if_required',
    });

    if (error) {
      setMessage(error.message || "An unexpected error occurred.");
    } else if (paymentIntent && paymentIntent.status === 'succeeded') {
        setMessage('Payment succeeded! 🎉');
        
        if (!isSubscription && !isService && cartData.items.length > 0) {
            // Save the order to the database for marketplace items
            await createOrder(cartData.items, paymentIntent.id, finalTotal);
            clearCart();
        }

        // For services, the webhook will handle the status update.
        
        setPaymentSucceeded(true);
    }

    setIsProcessing(false);
  };
  
  const subtotal = useMemo(() => {
    return cart ? cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0) : 0;
  }, [cart]);

  const deliveryFee = cart ? cart.deliveryFee : 0;

  const finalTotal = useMemo(() => {
      return isSubscription || isService ? totalAmount : subtotal + deliveryFee;
  }, [isSubscription, isService, totalAmount, subtotal, deliveryFee]);

  const formatCurrency = (value: number) => {
    return `R$ ${value.toFixed(2).replace('.', ',')}`;
  }


  if (paymentSucceeded) {
      return (
        <Card className="text-center p-8">
            <CardContent className="flex flex-col items-center gap-4">
                <CheckCircle className="w-16 h-16 text-green-500" />
                <h2 className="text-2xl font-bold text-primary">Pagamento Aprovado!</h2>
                {isService ? (
                    <p className="text-muted-foreground">O profissional foi notificado e está a caminho. Você pode acompanhar o status na página 'Minhas Solicitações'.</p>
                ) : (
                    <p className="text-muted-foreground">Obrigado pela sua compra. Você receberá uma confirmação em breve no seu e-mail e pode ver os detalhes do pedido no seu perfil.</p>
                )}
            </CardContent>
        </Card>
      )
  }

  const renderOrderSummary = () => (
    <div className="space-y-4">
        <h1 className="text-3xl font-headline text-primary">{t.title}</h1>
        
        <Card>
            <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
                <ShoppingBag className="w-5 h-5" />
                {t.orderSummary}
            </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
            {cart?.items.map(item => (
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
                <p className="font-mono">{formatCurrency(deliveryFee)}</p>
            </div>
            <Separator />
            <div className="flex justify-between items-center font-bold text-lg">
                <p>{t.total}</p>
                <p className="font-mono">{formatCurrency(finalTotal)}</p>
            </div>
            </CardContent>
        </Card>
        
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
    </div>
  )

  const getButtonText = () => {
      if (isProcessing) {
          return <LoaderCircle className="animate-spin" />;
      }
      if (isSubscription) {
          return `Assinar - ${formatCurrency(finalTotal)}`;
      }
      if (isService) {
          return `Pagar Taxa Inicial - ${formatCurrency(finalTotal)}`;
      }
      return `${t.placeOrder} - ${formatCurrency(finalTotal)}`;
  }

  return (
    <div className={!isSubscription && !isService ? "grid md:grid-cols-2 gap-8" : ""}>
        <div>
             <form id="payment-form" onSubmit={handleSubmit}>
                <PaymentElement id="payment-element" />
                <Button disabled={isProcessing || !stripe || !elements} id="submit" className='w-full mt-4 h-12 text-lg'>
                    <span id="button-text">
                        {getButtonText()}
                    </span>
                </Button>
                {message && <div id="payment-message" className='text-center text-sm text-destructive mt-2'>{message}</div>}
            </form>
        </div>
        {!isSubscription && !isService && cart && renderOrderSummary()}
    </div>
  );
}
