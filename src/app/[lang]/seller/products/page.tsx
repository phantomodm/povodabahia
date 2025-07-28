

'use client';

import MarketPage from "@/app/[lang]/market/page";
import { Locale } from "@/i18n-config";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";
import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

const ProductUploader = dynamic(() => import('@/components/ProductUploader').then(mod => mod.ProductUploader), {
  loading: () => <Skeleton className="h-64 w-full" />,
});


export default function SellerProductsPage({ params: { lang } }: { params: { lang: Locale }}) {
    // We can reuse the main marketplace page component here to show the seller their products.
    // In a more advanced scenario, this page could have additional seller-specific controls.
    return (
        <div className="p-6">
            <div className="flex justify-end mb-4">
                <Dialog>
                    <DialogTrigger asChild>
                        <Button variant="outline">
                            <Upload className="mr-2 h-4 w-4" />
                            Importar CSV
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                        <DialogHeader>
                            <DialogTitle>Importar Produtos via CSV</DialogTitle>
                            <DialogDescription>
                                Faça o upload de um arquivo CSV para adicionar ou atualizar produtos em massa.
                            </DialogDescription>
                        </DialogHeader>
                        <ProductUploader />
                    </DialogContent>
                </Dialog>
            </div>
           <MarketPage params={{ lang }} />
        </div>
    )
}
