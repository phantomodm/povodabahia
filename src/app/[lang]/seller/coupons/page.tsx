

'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TicketPercent, PlusCircle, Trash2, LoaderCircle, Power, PowerOff } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from 'date-fns';
import { useEffect, useState, useTransition } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { getCouponsForSeller, createCoupon, updateCouponStatus, deleteCoupon } from "@/app/actions/coupons";
import { CouponDialog } from "@/components/CouponDialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/components/ui/use-toast";


function DeleteCouponButton({ couponId }: { couponId: string }) {
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();

    const handleDelete = () => {
        startTransition(async () => {
            const result = await deleteCoupon(couponId);
            if (result.error) {
                toast({ title: 'Erro ao deletar', description: result.error, variant: 'destructive' });
            } else {
                toast({ title: 'Cupom deletado com sucesso!' });
            }
        });
    };

    return (
         <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button variant="ghost" size="icon">
                    <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Esta ação não pode ser desfeita. Isso irá deletar permanentemente o cupom.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} disabled={isPending}>
                        {isPending && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                        Deletar
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}

function ToggleCouponButton({ coupon }: { coupon: any }) {
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();

    const handleToggle = () => {
        startTransition(async () => {
            const result = await updateCouponStatus(coupon.id, !coupon.active);
            if (result.error) {
                toast({ title: 'Erro ao alterar status', description: result.error, variant: 'destructive' });
            } else {
                toast({ title: `Cupom ${!coupon.active ? 'ativado' : 'desativado'} com sucesso!` });
            }
        });
    }

    return (
        <Button variant="ghost" size="icon" onClick={handleToggle} disabled={isPending}>
            {isPending ? (
                <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : coupon.active ? (
                <Power className="h-4 w-4 text-green-500" />
            ) : (
                <PowerOff className="h-4 w-4 text-muted-foreground" />
            )}
        </Button>
    )
}

export default function SellerCouponsPage() {
    const [coupons, setCoupons] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            const { data, error } = await getCouponsForSeller();
            if (error) {
                console.error(error);
            } else {
                setCoupons(data);
            }
            setLoading(false);
        };
        fetchData();
    }, []);

    if (loading) {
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

    const formatDiscount = (type: string, value: number) => {
        if (type === 'percentage') {
            return `${value}%`;
        }
        return `R$ ${value.toFixed(2)}`;
    }

    return (
        <div className="p-4 md:p-6 space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <CardTitle className="text-3xl font-headline flex items-center gap-2">
                        <TicketPercent className="w-8 h-8 text-primary" />
                        Gerenciar Cupons
                    </CardTitle>
                    <CardDescription>Crie e gerencie códigos de desconto para sua loja.</CardDescription>
                </div>
                <CouponDialog />
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Seus Cupons</CardTitle>
                    <CardDescription>Acompanhe todos os seus cupons de desconto ativos e inativos.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Código</TableHead>
                                <TableHead>Desconto</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Usos / Limite</TableHead>
                                <TableHead>Expira em</TableHead>
                                <TableHead className="text-right">Ações</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {coupons.length > 0 ? coupons.map((coupon: any) => (
                                <TableRow key={coupon.id}>
                                    <TableCell className="font-mono font-medium">{coupon.code}</TableCell>
                                    <TableCell>{formatDiscount(coupon.discountType, coupon.discountValue)}</TableCell>
                                    <TableCell>
                                        <Badge variant={coupon.active ? 'default' : 'secondary'}>
                                            {coupon.active ? 'Ativo' : 'Inativo'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        {coupon.usageCount} / {coupon.usageLimit || '∞'}
                                    </TableCell>
                                    <TableCell>
                                        {coupon.expiresAt ? format(new Date(coupon.expiresAt), 'dd/MM/yyyy') : 'Nunca'}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <ToggleCouponButton coupon={coupon} />
                                        <DeleteCouponButton couponId={coupon.id} />
                                    </TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-24 text-center">
                                        Você ainda não criou nenhum cupom.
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
