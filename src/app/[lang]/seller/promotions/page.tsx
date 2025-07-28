

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Megaphone, PlusCircle } from "lucide-react";
import { getPromotions, createPromotion } from "@/app/actions/promotions";
import { getProducts } from "@/app/actions/products";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from 'date-fns';

const PRODUCT_CATEGORIES = ["Acessórios", "Instrumentos", "Vestuário", "Decoração"];


export default async function SellerPromotionsPage() {
    const promotions = await getPromotions();
    const products = await getProducts();

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <CardTitle className="text-3xl font-headline flex items-center gap-2">
                        <Megaphone className="w-8 h-8 text-primary" />
                        Promoções "Destaque"
                    </CardTitle>
                    <CardDescription>Crie campanhas para impulsionar seus produtos e alcançar mais clientes.</CardDescription>
                </div>
                <Dialog>
                    <DialogTrigger asChild>
                        <Button>
                            <PlusCircle className="mr-2 h-5 w-5"/>
                            Criar Nova Promoção
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle className="font-headline text-2xl">Nova Promoção de Destaque</DialogTitle>
                            <DialogDescription>Selecione um produto e defina o orçamento e a duração da campanha.</DialogDescription>
                        </DialogHeader>
                        <form action={createPromotion}>
                            <div className="space-y-4 py-4">
                                <div className="space-y-2">
                                    <Label htmlFor="productId">Produto</Label>
                                    <Select name="productId" required>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Selecione um produto para promover" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {products.map((product: any) => (
                                                <SelectItem key={product.id} value={product.id}>{product.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="targetingCategory">Categoria de Veiculação (Opcional)</Label>
                                    <Select name="targetingCategory">
                                        <SelectTrigger>
                                            <SelectValue placeholder="Todas as Categorias" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">Todas as Categorias</SelectItem>
                                            {PRODUCT_CATEGORIES.map((category) => (
                                                <SelectItem key={category} value={category}>{category}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="dailyBudget">Orçamento Diário (R$)</Label>
                                    <Input id="dailyBudget" name="dailyBudget" type="number" step="1" min="5" placeholder="Ex: 20.00" required />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="startDate">Data de Início</Label>
                                        <Input id="startDate" name="startDate" type="date" required />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="endDate">Data de Término</Label>
                                        <Input id="endDate" name="endDate" type="date" required />
                                    </div>
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="submit">Confirmar e Publicar</Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Minhas Promoções Ativas</CardTitle>
                    <CardDescription>Acompanhe o desempenho de suas campanhas de destaque.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Produto</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Período</TableHead>
                                <TableHead className="text-right">Orçamento</TableHead>
                                <TableHead className="text-right">Impressões</TableHead>
                                <TableHead className="text-right">Cliques</TableHead>
                                <TableHead className="text-right">CTR</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {promotions.length > 0 ? promotions.map((promo: any) => (
                                <TableRow key={promo.id}>
                                    <TableCell className="font-medium">{promo.productName}</TableCell>
                                    <TableCell><Badge>{promo.status}</Badge></TableCell>
                                    <TableCell>
                                        {format(promo.startDate.toDate(), 'dd/MM/yyyy')} - {format(promo.endDate.toDate(), 'dd/MM/yyyy')}
                                    </TableCell>
                                    <TableCell className="text-right">R$ {promo.dailyBudget.toFixed(2)}</TableCell>
                                    <TableCell className="text-right">{promo.impressions}</TableCell>
                                    <TableCell className="text-right">{promo.clicks}</TableCell>
                                    <TableCell className="text-right">{promo.ctr}</TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                                        Você ainda não tem nenhuma promoção ativa.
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
