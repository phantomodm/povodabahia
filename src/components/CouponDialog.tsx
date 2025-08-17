

'use client';

import { useFormState } from 'react-dom';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PlusCircle, LoaderCircle } from "lucide-react";
import { createCoupon } from "@/app/actions/coupons";
import { useFormStatus } from "react-dom";
import { useEffect, useState } from "react";
import { useToast } from './ui/use-toast';

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending}>
            {pending ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : null}
            Criar Cupom
        </Button>
    )
}

const initialState = {
    error: null,
    success: false,
};

export function CouponDialog() {
    const [state, formAction] = useFormState(createCoupon, initialState);
    const [open, setOpen] = useState(false);
    const { toast } = useToast();

    useEffect(() => {
        if (state.error) {
            toast({ variant: 'destructive', title: 'Erro ao criar cupom', description: state.error });
        }
        if (state.success) {
            toast({ title: 'Cupom criado com sucesso!' });
            setOpen(false);
        }
    }, [state, toast]);


    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                 <Button>
                    <PlusCircle className="mr-2 h-5 w-5"/>
                    Criar Cupom
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="font-headline text-2xl">Criar Novo Cupom</DialogTitle>
                    <DialogDescription>Crie um código de desconto para seus clientes.</DialogDescription>
                </DialogHeader>
                <form action={formAction}>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="code">Código do Cupom</Label>
                            <Input id="code" name="code" placeholder="Ex: VERAO10" required />
                        </div>

                         <div className="grid grid-cols-2 gap-4">
                             <div className="space-y-2">
                                <Label htmlFor="discountType">Tipo de Desconto</Label>
                                <Select name="discountType" defaultValue="percentage" required>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="percentage">Porcentagem (%)</SelectItem>
                                        <SelectItem value="fixed_amount">Valor Fixo (R$)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="discountValue">Valor do Desconto</Label>
                                <Input id="discountValue" name="discountValue" type="number" step="0.01" min="0" placeholder="Ex: 10 ou 25.50" required />
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="minSpend">Gasto Mínimo (R$, opcional)</Label>
                                <Input id="minSpend" name="minSpend" type="number" step="0.01" min="0" placeholder="Ex: 100" />
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="usageLimit">Limite de Uso (opcional)</Label>
                                <Input id="usageLimit" name="usageLimit" type="number" step="1" min="0" placeholder="Ex: 100" />
                            </div>
                        </div>

                         <div className="space-y-2">
                            <Label htmlFor="expiresAt">Data de Expiração (opcional)</Label>
                            <Input id="expiresAt" name="expiresAt" type="date" />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="applicableCategory">Aplicar a uma Categoria (opcional)</Label>
                            <Select name="applicableCategory">
                                <SelectTrigger>
                                    <SelectValue placeholder="Todas as categorias" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Todas as Categorias</SelectItem>
                                    <SelectItem value="Acessórios">Acessórios</SelectItem>
                                    <SelectItem value="Instrumentos">Instrumentos</SelectItem>
                                    <SelectItem value="Vestuário">Vestuário</SelectItem>
                                    <SelectItem value="Decoração">Decoração</SelectItem>
                                    <SelectItem value="Tours">Tours</SelectItem>
                                </SelectContent>
                            </Select>
                            <p className="text-xs text-muted-foreground">Deixe em branco para aplicar a todos os produtos da sua loja.</p>
                        </div>

                    </div>
                    <DialogFooter>
                        <SubmitButton />
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
