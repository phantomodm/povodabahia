
'use client';

import { useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import Papa from 'papaparse';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { CheckCircle2, XCircle, LoaderCircle, Download, TriangleAlert } from 'lucide-react';
import { bulkUpdateProducts } from '@/app/actions/products';

type UploadState = {
    result?: {
        success: boolean;
        created: number;
        updated: number;
        deleted: number;
    } | null;
    error?: string | null;
}

const initialState: UploadState = {
    result: null,
    error: null
};

async function handleBulkUpload(prevState: UploadState, formData: FormData): Promise<UploadState> {
    const productsJson = formData.get('products');
    if (!productsJson || typeof productsJson !== 'string') {
        return { error: 'Nenhum dado de produto encontrado.' };
    }
    try {
        const products = JSON.parse(productsJson);
        const result = await bulkUpdateProducts(products);
        if (result.error) {
            return { error: result.error };
        }
        return { result: result as any };
    } catch (e: any) {
        console.error(e);
        return { error: e.message || "Falha ao processar o upload." };
    }
}


function SubmitButton({ disabled }: { disabled: boolean }) {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending || disabled} className="w-full">
            {pending ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : null}
            Processar Arquivo
        </Button>
    )
}

export default function ProductUploader() {
    const [state, formAction] = useFormState(handleBulkUpload, initialState);
    const [products, setProducts] = useState<any[]>([]);
    const [fileName, setFileName] = useState('');
    const [parseError, setParseError] = useState<string | null>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setFileName(file.name);
            setParseError(null);
            setProducts([]);
            state.result = null;
            state.error = null;

            Papa.parse(file, {
                header: true,
                skipEmptyLines: true,
                complete: (results) => {
                    if (results.errors.length) {
                        setParseError(`Erro na linha ${results.errors[0].row}: ${results.errors[0].message}`);
                    } else {
                        // Filter out any objects that are empty (e.g. just have an empty name)
                        const cleanData = results.data.filter((row: any) => Object.values(row).some(val => val !== ''));
                        setProducts(cleanData);
                    }
                },
            });
        }
    };

    const csvTemplate = "id,name,price,description,category,imageUrl,_action\n,Meu Novo Produto,99.99,Descrição do novo produto,Acessórios,https://placehold.co/600x400,create\nEXISTING_ID_1,Nome Atualizado,89.90,,,,update\nEXISTING_ID_2,,,,,,,delete";
    const downloadTemplate = () => {
        const blob = new Blob([csvTemplate], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', 'template_produtos.csv');
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    return (
        <div className="space-y-4">
            <div className="p-4 border-l-4 border-yellow-500 bg-yellow-500/10 rounded-r-lg">
                <div className="flex items-start gap-3">
                    <TriangleAlert className="h-5 w-5 text-yellow-600" />
                    <div>
                        <h3 className="font-semibold text-yellow-800">Instruções Importantes</h3>
                        <ul className="list-disc list-inside text-sm text-yellow-700 mt-2 space-y-1">
                            <li>Para **atualizar** um produto, forneça o `id` e as colunas que deseja alterar.</li>
                            <li>Para **deletar** um produto, forneça o `id` e defina a coluna `_action` como `delete`.</li>
                            <li>Para **criar** um novo produto, deixe o `id` em branco. `name` e `price` são obrigatórios.</li>
                            <li>Colunas não fornecidas para um produto existente não serão alteradas.</li>
                        </ul>
                    </div>
                </div>
                 <Button variant="outline" size="sm" onClick={downloadTemplate} className="mt-3">
                    <Download className="mr-2 h-4 w-4" />
                    Baixar Template CSV
                </Button>
            </div>

            <form action={formAction} className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="csv-upload">Arquivo CSV</Label>
                    <Input id="csv-upload" type="file" accept=".csv" onChange={handleFileChange} />
                </div>
                <input type="hidden" name="products" value={JSON.stringify(products)} />
                <SubmitButton disabled={products.length === 0 || !!parseError} />
            </form>

            {parseError && (
                <Alert variant="destructive">
                    <XCircle className="h-4 w-4" />
                    <AlertTitle>Erro ao Ler Arquivo</AlertTitle>
                    <AlertDescription>{parseError}</AlertDescription>
                </Alert>
            )}

            {state.error && (
                <Alert variant="destructive">
                    <XCircle className="h-4 w-4" />
                    <AlertTitle>Erro no Processamento</AlertTitle>
                    <AlertDescription>{state.error}</AlertDescription>
                </Alert>
            )}

            {state.result?.success && (
                 <Alert variant="default" className="border-green-500">
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                    <AlertTitle>Processamento Concluído</AlertTitle>
                    <AlertDescription>
                        {state.result.created} produtos criados, {state.result.updated} atualizados, {state.result.deleted} deletados.
                    </AlertDescription>
                </Alert>
            )}

            {products.length > 0 && !parseError && (
                <div>
                    <h3 className="font-semibold mb-2">Pré-visualização do Arquivo: {products.length} linhas encontradas</h3>
                    <div className="max-h-60 overflow-auto rounded-lg border">
                        <Table>
                            <TableHeader className="sticky top-0 bg-muted">
                                <TableRow>
                                    {Object.keys(products[0]).map(key => <TableHead key={key}>{key}</TableHead>)}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {products.slice(0, 10).map((product, index) => (
                                    <TableRow key={index}>
                                        {Object.values(product).map((value: any, i) => <TableCell key={i} className="truncate max-w-[100px]">{value}</TableCell>)}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                    {products.length > 10 && <p className="text-sm text-muted-foreground text-center mt-2">Mostrando as primeiras 10 linhas.</p>}
                </div>
            )}
        </div>
    );
}
