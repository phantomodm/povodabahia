
'use client';

import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductEditForm } from "@/components/ProductEditForm";
import { sanitizeAndLinkify } from "@/lib/sanitize";


export default function SellerEditProductPage({ params }: { params: { productId: string }}) {
    const [product, setProduct] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    const sanitizedProductId = sanitizeAndLinkify(params.productId);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                setLoading(true);
                const docRef = doc(db, "products", sanitizedProductId);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    setProduct({ id: docSnap.id, ...docSnap.data() });
                } else {
                    setError("Produto não encontrado.");
                }
            } catch (err) {
                setError("Falha ao carregar o produto.");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [sanitizedProductId]);


    return (
        <div className="p-4 md:p-6 space-y-6">
            <CardHeader className="p-0">
                <CardTitle className="text-3xl font-headline text-primary">Editar Produto</CardTitle>
                <CardDescription>
                    Gerencie os detalhes, fotos e preços do seu produto.
                </CardDescription>
            </CardHeader>
            
            {loading && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 space-y-6">
                        <Skeleton className="h-64 w-full" />
                        <Skeleton className="h-80 w-full" />
                    </div>
                    <div className="space-y-6">
                        <Skeleton className="h-48 w-full" />
                        <Skeleton className="h-12 w-full" />
                    </div>
                </div>
            )}
            
            {error && <p className="text-destructive">{error}</p>}

            {!loading && product && <ProductEditForm product={product} />}

        </div>
    )
}
