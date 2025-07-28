
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function SellerProductsPage() {
    return (
        <div className="p-6">
            <Card>
                <CardHeader>
                    <CardTitle>Meus Produtos</CardTitle>
                    <CardDescription>Página de gerenciamento de produtos em construção.</CardDescription>
                </CardHeader>
                <CardContent>
                    <p>Aqui você poderá adicionar, editar e gerenciar seus produtos.</p>
                </CardContent>
            </Card>
        </div>
    )
}
