
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Megaphone, PlusCircle } from "lucide-react";

export default function SellerPromotionsPage() {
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
                <Button>
                    <PlusCircle className="mr-2 h-5 w-5"/>
                    Criar Nova Promoção
                </Button>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Minhas Promoções Ativas</CardTitle>
                    <CardDescription>Acompanhe o desempenho de suas campanhas de destaque.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="text-center py-12 text-muted-foreground">
                        <p>Você ainda não tem nenhuma promoção ativa.</p>
                        <p>Clique em "Criar Nova Promoção" para começar.</p>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
