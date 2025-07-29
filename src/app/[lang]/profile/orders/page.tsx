
import { getOrdersForUser } from "@/app/actions/orders";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { format } from "date-fns";
import { ptBR } from 'date-fns/locale';
import Image from "next/image";

export default async function OrdersPage() {
    const { data: orders, error } = await getOrdersForUser();

    const formatCurrency = (value: number) => {
        return `R$ ${value.toFixed(2).replace('.', ',')}`;
    }

    if (error) {
        return (
            <div className="p-4 text-center text-destructive">
                <p>Ocorreu um erro ao buscar seus pedidos: {error}</p>
            </div>
        )
    }

    return (
        <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-6">
            <CardHeader className="p-0">
                <CardTitle className="text-3xl font-headline text-primary">Meus Pedidos</CardTitle>
                <CardDescription>Acompanhe o histórico de suas compras.</CardDescription>
            </CardHeader>
            
            {orders.length > 0 ? (
                <Accordion type="single" collapsible className="w-full">
                    {orders.map((order: any) => (
                        <AccordionItem value={order.id} key={order.id}>
                            <AccordionTrigger>
                                <div className="flex justify-between w-full pr-4 text-left">
                                    <div>
                                        <p className="font-bold">Pedido #{order.id.substring(0, 6)}</p>
                                        <p className="text-sm text-muted-foreground">
                                            {format(new Date(order.createdAt), "dd 'de' MMMM, yyyy", { locale: ptBR })}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold">{formatCurrency(order.totalAmount)}</p>
                                        <p className="text-sm text-green-600 font-semibold capitalize">{order.status}</p>
                                    </div>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent>
                               <div className="p-4 bg-muted/50 rounded-b-md">
                                 <h4 className="font-semibold mb-2">Itens do Pedido:</h4>
                                 <div className="space-y-4">
                                     {order.items.map((item: any, index: number) => (
                                         <div key={index} className="flex items-center gap-4">
                                             <Image 
                                                src={item.imageUrl || "https://placehold.co/100x100"}
                                                alt={item.name}
                                                width={64}
                                                height={64}
                                                className="w-16 h-16 rounded-md object-cover border"
                                             />
                                             <div className="flex-grow">
                                                <p className="font-semibold">{item.name}</p>
                                                <p className="text-sm text-muted-foreground">
                                                    {item.quantity} x {formatCurrency(item.price)}
                                                </p>
                                             </div>
                                             <p className="font-semibold">{formatCurrency(item.quantity * item.price)}</p>
                                         </div>
                                     ))}
                                 </div>
                                 <Separator className="my-4"/>
                                 <div className="space-y-2">
                                     <h4 className="font-semibold">Endereço de Entrega</h4>
                                     <p className="text-sm text-muted-foreground">
                                         {order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.postalCode}
                                     </p>
                                 </div>
                               </div>
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            ) : (
                <div className="text-center py-16 text-muted-foreground">
                    <p>Você ainda não fez nenhum pedido.</p>
                </div>
            )}
        </div>
    )
}
