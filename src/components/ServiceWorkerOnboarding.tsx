
"use client";

import { useState, useTransition, useEffect } from "react";
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "./ui/card";
import { Button } from "./ui/button";
import { LoaderCircle, ArrowLeft, ArrowRight, Sparkles, Check, GripVertical, PlusCircle, XCircle, CreditCard } from "lucide-react";
import type { getDictionary } from "@/lib/get-dictionary";
import { updateUserProfile } from "@/app/actions/users";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "./ui/badge";
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import Link from "next/link";
import { useParams } from "next/navigation";
import { Locale } from "@/i18n-config";
import Joyride, { Step, CallBackProps, STATUS, EVENTS } from 'react-joyride';

const TOTAL_STEPS = 3; // Added a final subscription step

// In a real app, this would come from a config or database
const AVAILABLE_SERVICES = [
  { id: "Diarista", name: "Diarista" },
  { id: "Limpeza Pós-Obra", name: "Limpeza Pós-Obra" },
  { id: "Encanador", name: "Encanador" },
  { id: "Eletricista", name: "Eletricista" },
  { id: "Pintor", name: "Pintor" },
  { id: "Pedreiro", name: "Pedreiro" },
  { id: "Montador de Móveis", name: "Montador de Móveis" },
  { id: "Carpinteiro", name: "Carpinteiro" },
  { id: "Jardineiro", name: "Jardineiro" },
];

export function ServiceWorkerOnboarding({ dictionary }: { dictionary: Awaited<ReturnType<typeof getDictionary>> }) {
    const [step, setStep] = useState(1);
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();
    const params = useParams<{ lang: Locale }>();
    
    // In a real app, you'd get this from remote config
    const workerEnrolledServicesLimit = 1;

    const [preferredServices, setPreferredServices] = useState<(typeof AVAILABLE_SERVICES)[0][]>([]);
    const [availableServices, setAvailableServices] = useState(AVAILABLE_SERVICES);
    
    const [isTourRunning, setIsTourRunning] = useState(false);

    useEffect(() => {
        // Start the tour once the component is mounted
        setIsTourRunning(true);
    }, []);

    const tourSteps: Step[] = [
        {
            target: '#step-1-services',
            content: 'Selecione os serviços que você oferece. Você pode escolher vários.',
            disableBeacon: true,
        },
        {
            target: '#step-2-ranking',
            content: 'Arraste e solte para classificar seus serviços por preferência. O de cima será seu serviço principal.',
        },
        {
            target: '#step-3-subscription',
            content: 'O último passo é ativar sua assinatura de Provedor para começar a receber trabalhos!',
        },
    ];

    const handleJoyrideCallback = (data: CallBackProps) => {
        const { status, type } = data;
        const finishedStatuses: string[] = [STATUS.FINISHED, STATUS.SKIPPED];

        if (finishedStatuses.includes(status)) {
            setIsTourRunning(false);
        } else if (type === EVENTS.STEP_AFTER || type === EVENTS.TARGET_NOT_FOUND) {
            // Nothing to do here, Joyride handles step progression internally
        }
    };
    
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | { name: string; value: string }) => {
        const { name, value } = 'target' in e ? e.target : e;
    };

    const handleSelectService = (service: (typeof AVAILABLE_SERVICES)[0]) => {
        setPreferredServices(prev => [...prev, service]);
        setAvailableServices(prev => prev.filter(s => s.id !== service.id));
    };
    
    const handleRemoveService = (service: (typeof AVAILABLE_SERVICES)[0]) => {
        setAvailableServices(prev => [...prev, service].sort((a,b) => AVAILABLE_SERVICES.findIndex(s => s.id === a.id) - AVAILABLE_SERVICES.findIndex(s => s.id === b.id)));
        setPreferredServices(prev => prev.filter(s => s.id !== service.id));
    };

    const onDragEnd = (result: DropResult) => {
        if (!result.destination) return;

        const items = Array.from(preferredServices);
        const [reorderedItem] = items.splice(result.source.index, 1);
        items.splice(result.destination.index, 0, reorderedItem);

        setPreferredServices(items);
    };

    const handleSubmit = () => {
        startTransition(async () => {
            const formData = new FormData();
            preferredServices.forEach(service => {
                formData.append('services', service.id);
            });

            const result = await updateUserProfile(formData);
            if (result.error) {
                 toast({ title: "Erro ao cadastrar", description: result.error, variant: "destructive" });
            } else {
                toast({ title: "Serviços salvos com sucesso!", description: "O próximo passo é ativar sua assinatura." });
                nextStep(); // Move to subscription step
            }
        });
    };

    const nextStep = () => setStep(s => Math.min(s + 1, TOTAL_STEPS));
    const prevStep = () => setStep(s => Math.max(1, s - 1));

    const renderStep = () => {
        switch (step) {
            case 1:
                return (
                     <CardContent className="space-y-6" id="step-1-services">
                        <div>
                            <h3 className="font-semibold text-lg">Quais serviços você oferece?</h3>
                            <p className="text-sm text-muted-foreground">Selecione todos os serviços que você está apto a realizar. Você pode reordená-los por preferência na próxima etapa.</p>
                        </div>
                        <div className="p-4 bg-muted/50 rounded-lg min-h-[100px]">
                            <h4 className="font-semibold text-sm mb-2" id="selected-services-label">Serviços Selecionados:</h4>
                            <div className="flex flex-wrap gap-2" role="listbox" aria-labelledby="selected-services-label">
                                {preferredServices.length === 0 && <p className="text-xs text-muted-foreground">Nenhum serviço selecionado</p>}
                                {preferredServices.map(service => (
                                    <Badge key={service.id} className="cursor-pointer py-1 px-2 text-sm" onClick={() => handleRemoveService(service)} role="option" aria-selected="true" tabIndex={0}>
                                        {service.name} <XCircle className="w-3 h-3 ml-1.5" aria-hidden="true"/>
                                    </Badge>
                                ))}
                            </div>
                        </div>
                        <div className="p-4 bg-muted/50 rounded-lg">
                            <h4 className="font-semibold text-sm mb-2" id="available-services-label">Serviços Disponíveis:</h4>
                            <div className="flex flex-wrap gap-2" role="listbox" aria-labelledby="available-services-label">
                                {availableServices.map(service => (
                                    <Badge key={service.id} variant="secondary" className="cursor-pointer py-1 px-2 text-sm" onClick={() => handleSelectService(service)} role="option" aria-selected="false" tabIndex={0}>
                                        {service.name} <PlusCircle className="w-3 h-3 ml-1.5" aria-hidden="true"/>
                                    </Badge>
                                ))}
                            </div>
                        </div>
                    </CardContent>
                );
            case 2:
                 return (
                     <CardContent className="space-y-4" id="step-2-ranking">
                        <div>
                            <h3 className="font-semibold text-lg">Ordene por preferência</h3>
                            <p className="text-sm text-muted-foreground">
                                Organize os serviços na ordem que você prefere receber. Inicialmente, você será notificado apenas para o seu serviço principal.
                            </p>
                        </div>
                        <DragDropContext onDragEnd={onDragEnd}>
                            <Droppable droppableId="services" isDropDisabled={false} isCombineEnabled={false}>
                                {(provided) => (
                                    <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-2">
                                        {preferredServices.map((service, index) => (
                                            <Draggable key={service.id} draggableId={service.id} index={index}>
                                                {(provided) => (
                                                    <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps}>
                                                        <Card className="p-3 flex items-center gap-3 bg-secondary" aria-label={`${index + 1}: ${service.name}`}>
                                                            <GripVertical className="h-5 w-5 text-muted-foreground" aria-hidden="true"/>
                                                            <span className="font-semibold">{service.name}</span>
                                                            {index < workerEnrolledServicesLimit && <Badge className="ml-auto">Principal</Badge>}
                                                        </Card>
                                                    </div>
                                                )}
                                            </Draggable>
                                        ))}
                                        {provided.placeholder}
                                    </div>
                                )}
                            </Droppable>
                        </DragDropContext>
                    </CardContent>
                );
            case 3:
                return (
                    <CardContent className="text-center space-y-4 py-12" id="step-3-subscription">
                        <CreditCard className="w-16 h-16 text-green-500 mx-auto bg-green-500/10 rounded-full p-3" />
                        <h3 className="font-semibold text-2xl">Último Passo: Ative sua Assinatura</h3>
                        <p className="text-muted-foreground">Para começar a receber solicitações de serviços e orçamentos de clientes, é necessário ativar a assinatura de prestador. Ela garante seu acesso à nossa rede de clientes.</p>
                        <Button asChild size="lg">
                           <Link href={`/${params.lang}/seller/subscription`}>Ativar Assinatura de Prestador</Link>
                        </Button>
                    </CardContent>
                );
        }
    };


    return (
        <div className="p-4 max-w-2xl mx-auto">
             <Joyride
                continuous
                run={isTourRunning}
                steps={tourSteps}
                scrollToFirstStep
                showProgress
                showSkipButton
                callback={handleJoyrideCallback}
                styles={{
                    options: {
                    arrowColor: '#fff',
                    backgroundColor: '#fff',
                    primaryColor: '#0044ff',
                    textColor: '#333',
                    },
                }}
                />
             <Card>
                <CardHeader className="items-center text-center">
                    <CardTitle className="font-headline text-3xl text-primary">Seja um Prestador Parceiro</CardTitle>
                    <CardDescription className="max-w-prose">Faça parte da nossa rede de profissionais, ajude a comunidade e ganhe uma renda extra no seu tempo livre.</CardDescription>
                </CardHeader>
                
                {renderStep()}

                {step < TOTAL_STEPS ? (
                    <CardFooter className="flex justify-between">
                        <Button variant="outline" onClick={prevStep} disabled={step === 1}>
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Voltar
                        </Button>
                        <Button onClick={step === 2 ? handleSubmit : nextStep} disabled={preferredServices.length === 0 || isPending}>
                            {isPending ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : null}
                            {step === 2 ? 'Salvar e Continuar' : 'Próximo'}
                            <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                    </CardFooter>
                ) : null}
            </Card>
        </div>
    );
}
