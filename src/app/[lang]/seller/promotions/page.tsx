

'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Megaphone, PlusCircle, X, CheckCircle, Globe, MapPin, Info, Users, XCircle } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from 'date-fns';
import { useEffect, useState, useTransition } from 'react';
import type { getDictionary } from '@/lib/get-dictionary';
import { Locale } from '@/i18n-config';
import { Skeleton } from '@/components/ui/skeleton';
import { createPromotion, getPromotions } from "@/app/actions/promotions";
import { getProducts } from "@/app/actions/products";
import { getDictionary } from "@/lib/get-dictionary";
import Image from "next/image";
import { useFeatureFlag } from "@/hooks/use-feature-flag";
import { createPaymentIntentForPromotion } from "@/app/actions/stripe";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { LoaderCircle } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

const PRODUCT_CATEGORIES = ["Acessórios", "Instrumentos", "Vestuário", "Decoração"];

function CreatePromotionDialog({ products, dictionary }: { products: any[], dictionary: any }) {
    const t = dictionary.seller_promotions;
    const payAtCreationEnabled = useFeatureFlag('seller_promotion_pay_at_creation_enabled');

    const [details, setDetails] = useState<any>(null);
    const [clientSecret, setClientSecret] = useState<string>('');
    const [totalAmount, setTotalAmount] = useState<number>(0);
    const [isPending, startTransition] = useTransition();
    const [isPaymentProcessing, setIsPaymentProcessing] = useState(false);
    const [paymentSucceeded, setPaymentSucceeded] = useState(false);
    
    // New state for city targeting
    const [targetingCities, setTargetingCities] = useState<string[]>([]);
    const [currentCity, setCurrentCity] = useState('');

    const handleDetailsSubmit = async (formData: FormData) => {
        const promotionDetails = {
            productId: formData.get("productId") as string,
            dailyBudget: parseFloat(formData.get("dailyBudget") as string),
            startDate: new Date(formData.get("startDate") as string),
            endDate: new Date(formData.get("endDate") as string),
            targetingCategory: formData.get("targetingCategory") as string,
            targetingScope: formData.get("targetingScope") as 'local' | 'global' | 'city',
            imageFile: formData.get('image') as File,
            targetingCities: targetingCities,
        };

        setDetails(promotionDetails);

        if (payAtCreationEnabled) {
            startTransition(async () => {
                const result = await createPaymentIntentForPromotion(
                    promotionDetails.dailyBudget,
                    promotionDetails.startDate,
                    promotionDetails.endDate,
                    promotionDetails.productId,
                    promotionDetails.targetingScope,
                    promotionDetails.targetingCities
                );
                if (result.clientSecret) {
                    setClientSecret(result.clientSecret);
                    setTotalAmount(result.totalAmount!);
                } else {
                    console.error(result.error); // TODO: Show toast
                }
            });
        } else {
            // Original flow: create promotion directly
            startTransition(async () => {
                 await createPromotion(formData);
                 setPaymentSucceeded(true); // Simulate success for non-payment flow
            });
        }
    };

    const stripe = useStripe();
    const elements = useElements();

    const handlePaymentSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!stripe || !elements || !details) return;

        setIsPaymentProcessing(true);

        const { error, paymentIntent } = await stripe.confirmPayment({
            elements,
            redirect: 'if_required',
        });
        
        if (error) {
            console.error(error.message); // TODO: show toast
        } else if (paymentIntent && paymentIntent.status === 'succeeded') {
            const formData = new FormData();
            Object.entries(details).forEach(([key, value]) => {
                if (key === 'targetingCities' && Array.isArray(value)) {
                    value.forEach(city => formData.append('targetingCities', city));
                } else if (value) {
                    formData.append(key, value as any);
                }
            });
            formData.append('paymentIntentId', paymentIntent.id);
            await createPromotion(formData);
            setPaymentSucceeded(true);
        }
        setIsPaymentProcessing(false);
    }
    
    if (paymentSucceeded) {
        return (
            <div className="text-center p-8 space-y-4">
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
                <h3 className="text-2xl font-bold">Promoção Criada!</h3>
                <p className="text-muted-foreground">Sua campanha foi criada e está ativa. Você pode fechar esta janela.</p>
            </div>
        )
    }

    if (clientSecret) {
        return (
            <div>
                 <DialogHeader>
                    <DialogTitle className="font-headline text-2xl">Finalizar Pagamento</DialogTitle>
                    <DialogDescription>
                        Custo total da campanha: <span className="font-bold">R$ {totalAmount.toFixed(2)}</span>.
                        Complete o pagamento para ativar sua promoção.
                    </DialogDescription>
                </DialogHeader>
                 <form onSubmit={handlePaymentSubmit} className="py-4">
                    <PaymentElement />
                    <Button disabled={isPaymentProcessing || !stripe || !elements} className='w-full mt-4 h-12 text-lg'>
                        {isPaymentProcessing ? <LoaderCircle className="animate-spin" /> : `Pagar R$ ${totalAmount.toFixed(2)}`}
                    </Button>
                </form>
            </div>
        )
    }
    
    const addCity = () => {
        if (currentCity && !targetingCities.includes(currentCity)) {
            setTargetingCities([...targetingCities, currentCity]);
            setCurrentCity('');
        }
    };

    const removeCity = (cityToRemove: string) => {
        setTargetingCities(targetingCities.filter(city => city !== cityToRemove));
    };

    return (
        <>
            <DialogHeader>
                <DialogTitle className="font-headline text-2xl">{t.dialog.title}</DialogTitle>
                <DialogDescription>{t.dialog.description}</DialogDescription>
            </DialogHeader>
            <form action={handleDetailsSubmit} className="space-y-4">
                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="productId">{t.dialog.product_label}</Label>
                        <Select name="productId" required>
                            <SelectTrigger>
                                <SelectValue placeholder={t.dialog.product_placeholder} />
                            </SelectTrigger>
                            <SelectContent>
                                {products.map((product: any) => (
                                    <SelectItem key={product.id} value={product.id}>{product.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                     <div className="space-y-2">
                        <Label>Mídia da Campanha</Label>
                        <Input type="file" name="image" accept="image/*" />
                        <p className="text-xs text-muted-foreground">Envie uma imagem customizada ou deixe em branco para a IA gerar um vídeo automaticamente.</p>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="dailyBudget">{t.dialog.daily_budget_label}</Label>
                        <Input id="dailyBudget" name="dailyBudget" type="number" step="1" min="5" placeholder="Ex: 20.00" required />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="startDate">{t.dialog.start_date_label}</Label>
                            <Input id="startDate" name="startDate" type="date" required />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="endDate">{t.dialog.end_date_label}</Label>
                            <Input id="endDate" name="endDate" type="date" required />
                        </div>
                    </div>
                     <div className="space-y-2">
                        <Label>Alcance do Anúncio</Label>
                        <RadioGroup name="targetingScope" defaultValue="local" className="grid grid-cols-1 md:grid-cols-3 gap-2">
                            <Label htmlFor="scope-local" className="flex items-center gap-2 p-3 border rounded-md has-[:checked]:border-primary flex-1 cursor-pointer">
                                <RadioGroupItem value="local" id="scope-local" />
                                <MapPin className="w-5 h-5 text-blue-500"/>
                                <div>
                                    <p className="font-semibold">Local</p>
                                    <p className="text-xs text-muted-foreground">Alcança usuários perto de você.</p>
                                </div>
                            </Label>
                            <Label htmlFor="scope-city" className="flex items-center gap-2 p-3 border rounded-md has-[:checked]:border-primary flex-1 cursor-pointer">
                                <RadioGroupItem value="city" id="scope-city" />
                                <Users className="w-5 h-5 text-purple-500"/>
                                 <div>
                                    <p className="font-semibold">Cidades</p>
                                    <p className="text-xs text-muted-foreground">Alcança cidades específicas.</p>
                                </div>
                            </Label>
                             <Label htmlFor="scope-global" className="flex items-center gap-2 p-3 border rounded-md has-[:checked]:border-primary flex-1 cursor-pointer">
                                <RadioGroupItem value="global" id="scope-global" />
                                <Globe className="w-5 h-5 text-green-500"/>
                                 <div>
                                    <p className="font-semibold">Global</p>
                                    <p className="text-xs text-muted-foreground">Alcança todos os usuários.</p>
                                </div>
                            </Label>
                        </RadioGroup>
                    </div>

                    <div className="space-y-2">
                        <Label>Cidades Alvo</Label>
                         <div className="flex gap-2">
                           <Input 
                               value={currentCity}
                               onChange={(e) => setCurrentCity(e.target.value)}
                               placeholder="Ex: Ilhéus"
                           />
                           <Button type="button" onClick={addCity}>Adicionar</Button>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-2">
                            {targetingCities.map(city => (
                                <Badge key={city} variant="secondary">
                                    {city}
                                    <button type="button" onClick={() => removeCity(city)} className="ml-1.5"><XCircle className="h-4 w-4"/></button>
                                </Badge>
                            ))}
                        </div>
                    </div>


                     <div className="space-y-2">
                        <Label htmlFor="targetingCategory">Público-Alvo (Opcional)</Label>
                        <Select name="targetingCategory">
                            <SelectTrigger>
                                <SelectValue placeholder="Segmentar para um interesse específico" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="null">Nenhum (Geral)</SelectItem>
                                {PRODUCT_CATEGORIES.map((category) => (
                                    <SelectItem key={category} value={category}>{category}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <DialogFooter>
                    <Button type="submit" disabled={isPending}>
                        {isPending ? <LoaderCircle className="animate-spin" /> : payAtCreationEnabled ? "Continuar para Pagamento" : "Confirmar e Publicar"}
                    </Button>
                </DialogFooter>
            </form>
        </>
    );
}

export default function SellerPromotionsPage({ params: { lang } }: { params: { lang: Locale }}) {
    const [promotions, setPromotions] = useState<any[]>([]);
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [dictionary, setDictionary] = useState<any>(null);
    const globalAdRateMultiplier = useFeatureFlag('global_ad_rate_multiplier') as number;
    const targetedCityAdRateMultiplier = useFeatureFlag('targeted_city_ad_rate_multiplier') as number;

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            
            const dict = await getDictionary(lang);
            setDictionary(dict);

            const [promos, prods] = await Promise.all([
                getPromotions(),
                getProducts()
            ]);

            setPromotions(promos);
            setProducts(prods);
            setLoading(false);
        };
        fetchData();
    }, [lang]);

    if (loading || !dictionary) {
        return (
            <div className="p-6">
                 <div className="flex justify-between items-center mb-6">
                    <Skeleton className="h-12 w-1/2" />
                    <Skeleton className="h-10 w-48" />
                 </div>
                 <Card>
                    <CardHeader>
                        <Skeleton className="h-8 w-1/3" />
                        <Skeleton className="h-4 w-2/3" />
                    </CardHeader>
                    <CardContent>
                        <Skeleton className="h-48 w-full" />
                    </CardContent>
                 </Card>
            </div>
        )
    }

    const t = dictionary.seller_promotions;

    return (
        <div className="p-4 md:p-6 space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <CardTitle className="text-3xl font-headline flex items-center gap-2">
                        <Megaphone className="w-8 h-8 text-primary" />
                        {t.title}
                    </CardTitle>
                    <CardDescription>{t.description}</CardDescription>
                </div>
                <Dialog>
                    <DialogTrigger asChild>
                        <Button>
                            <PlusCircle className="mr-2 h-5 w-5"/>
                            {t.create_new_promotion}
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                        <Elements stripe={stripePromise}>
                            <CreatePromotionDialog products={products} dictionary={dictionary}/>
                        </Elements>
                    </DialogContent>
                </Dialog>
            </div>
            
             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                       <Info className="w-5 h-5 text-blue-500" />
                        Como Funciona a Cobrança
                    </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground space-y-2">
                    <p>Nossas campanhas são cobradas com base em um <strong>orçamento diário</strong> definido por você. O valor total da campanha é calculado multiplicando seu orçamento diário pelo número de dias da campanha, mais possíveis multiplicadores de alcance.</p>
                    <p>O pagamento do valor total é realizado no momento da criação da campanha via Stripe.</p>
                    <p>
                        <strong>Alcance Global:</strong> Campanhas com alcance "Global" têm um custo maior, refletido por um multiplicador de <strong>{globalAdRateMultiplier}x</strong> sobre o valor total, para compensar a maior exposição.
                    </p>
                     <p>
                        <strong>Alcance por Cidade:</strong> Campanhas com alcance para cidades específicas têm um multiplicador de <strong>{targetedCityAdRateMultiplier}x</strong> sobre o valor total.
                    </p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>{t.table_title}</CardTitle>
                    <CardDescription>{t.table_description}</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{t.table_headers.product}</TableHead>
                                <TableHead>Alcance</TableHead>
                                <TableHead>{t.table_headers.period}</TableHead>
                                <TableHead>{t.table_headers.budget}</TableHead>
                                <TableHead>Público</TableHead>
                                <TableHead className="text-right">{t.table_headers.impressions}</TableHead>
                                <TableHead className="text-right">{t.table_headers.clicks}</TableHead>
                                <TableHead className="text-right">{t.table_headers.ctr}</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {promotions.length > 0 ? promotions.map((promo: any) => (
                                <TableRow key={promo.id}>
                                    <TableCell className="font-medium">{promo.productName}</TableCell>
                                    <TableCell>
                                        <Badge variant={promo.targetingScope === 'global' ? 'default' : 'secondary'}>
                                            {promo.targetingScope === 'global' ? <Globe className="w-3 h-3 mr-1" /> : (promo.targetingScope === 'city' ? <Users className="w-3 h-3 mr-1" /> : <MapPin className="w-3 h-3 mr-1" />) }
                                            {promo.targetingScope === 'global' ? 'Global' : (promo.targetingScope === 'city' ? 'Cidades' : 'Local')}
                                        </Badge>
                                        {promo.targetingScope === 'city' && (
                                            <p className="text-xs text-muted-foreground truncate max-w-xs">{promo.targetingCities.join(', ')}</p>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        {format(promo.startDate.toDate(), 'dd/MM/yy')} - {format(promo.endDate.toDate(), 'dd/MM/yy')}
                                    </TableCell>
                                    <TableCell>R$ {promo.dailyBudget.toFixed(2)}</TableCell>
                                    <TableCell>
                                        <Badge variant={promo.targetingCategory ? "default" : "secondary"}>
                                            {promo.targetingCategory || "Geral"}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">{promo.impressions}</TableCell>
                                    <TableCell className="text-right">{promo.clicks}</TableCell>
                                    <TableCell className="text-right">{promo.ctr}</TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">
                                        {t.no_promotions}
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}


    