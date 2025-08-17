
'use client';

import { useState, useTransition } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Switch } from './ui/switch';
import { Table, TableBody, TableCell, TableHeader, TableHead, TableRow } from './ui/table';
import { updateRemoteConfigSettings } from '@/app/actions/settings';
import { LoaderCircle } from 'lucide-react';
import { useToast } from './ui/use-toast';

type Parameter = {
    defaultValue: { value: string };
    description: string;
};

type Parameters = Record<string, Parameter>;

export function FeatureFlagManager({ initialParameters }: { initialParameters: Parameters }) {
    const [params, setParams] = useState(initialParameters);
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();

    const handleValueChange = (key: string, value: string | boolean) => {
        setParams(prev => ({
            ...prev,
            [key]: {
                ...prev[key],
                defaultValue: { value: String(value) },
            },
        }));
    };

    const handleSave = () => {
        startTransition(async () => {
            const changedParams: Record<string, string> = {};
            Object.keys(params).forEach(key => {
                if (params[key].defaultValue.value !== initialParameters[key].defaultValue.value) {
                    changedParams[key] = params[key].defaultValue.value;
                }
            });

            if (Object.keys(changedParams).length === 0) {
                toast({ title: "Nenhuma alteração detectada." });
                return;
            }

            const result = await updateRemoteConfigSettings(changedParams);
            if (result.error) {
                toast({ variant: 'destructive', title: 'Erro ao Salvar', description: result.error });
            } else {
                toast({ title: 'Configurações salvas com sucesso!', description: 'Pode levar alguns minutos para as alterações se propagarem.' });
            }
        });
    };

    const renderInput = (key: string, param: Parameter) => {
        const value = param.defaultValue.value;
        if (value === 'true' || value === 'false') {
            return (
                <Switch
                    checked={value === 'true'}
                    onCheckedChange={(checked) => handleValueChange(key, checked)}
                />
            );
        }
        
        const isNumber = !isNaN(Number(value));
        return (
            <Input
                type={isNumber ? 'number' : 'text'}
                value={value}
                onChange={(e) => handleValueChange(key, e.target.value)}
                className="max-w-xs"
            />
        );
    };

    return (
        <div className="space-y-4">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Parâmetro</TableHead>
                        <TableHead>Valor</TableHead>
                        <TableHead>Descrição</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {Object.entries(params).map(([key, param]) => (
                        <TableRow key={key}>
                            <TableCell className="font-mono text-sm font-semibold">{key}</TableCell>
                            <TableCell>{renderInput(key, param)}</TableCell>
                            <TableCell className="text-muted-foreground text-xs">{param.description}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
            <div className="flex justify-end">
                <Button onClick={handleSave} disabled={isPending}>
                    {isPending && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                    Salvar Alterações
                </Button>
            </div>
        </div>
    );
}
