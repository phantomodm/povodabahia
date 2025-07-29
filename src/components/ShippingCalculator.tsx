
"use client";

import { useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { LoaderCircle, Truck } from 'lucide-react';
import { calculateShipping } from '@/ai/flows/calculate-shipping';

const initialState = {
    cost: null,
    estimatedDeliveryDays: null,
    error: null,
};

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending}>
            {pending && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
            Calcular
        </Button>
    )
}

export function ShippingCalculator() {
    const [state, formAction] = useFormState(async (prevState: any, formData: FormData) => {
        const cep = formData.get('cep') as string;
        if (!cep || !/^\d{5}-?\d{3}$/.test(cep)) {
            return { ...initialState, error: 'Por favor, insira um CEP válido.' };
        }
        try {
            const result = await calculateShipping({ destinationCep: cep });
            return { ...result, error: null };
        } catch (error) {
            return { ...initialState, error: 'Não foi possível calcular o frete.' };
        }
    }, initialState);


    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-lg">Calcular Frete e Prazo</CardTitle>
            </CardHeader>
            <CardContent>
                <form action={formAction} className="flex items-center gap-2">
                    <Input name="cep" placeholder="Digite seu CEP" className="max-w-xs" />
                    <SubmitButton />
                </form>
                {state?.error && <p className="text-sm text-red-500 mt-2">{state.error}</p>}
                {state?.cost !== null && (
                    <div className="mt-4 p-4 bg-muted rounded-lg">
                        <div className="flex items-center gap-2 font-semibold">
                           <Truck className="h-5 w-5 text-primary" />
                           <span>Custo Estimado: R$ {state.cost.toFixed(2)}</span>
                        </div>
                        <p className="text-sm text-muted-foreground ml-7">
                            Prazo de entrega: {state.estimatedDeliveryDays} dias úteis
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
