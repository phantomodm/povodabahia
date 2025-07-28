
"use client";

import { useFormState, useFormStatus } from "react-dom";
import { moderateContent } from "@/ai/flows/moderate-content";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CheckCircle2, XCircle, Send, LoaderCircle } from "lucide-react";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import type { ModerateContentOutput } from "@/ai/flows/moderate-content";

type ModerationState = {
  result: ModerateContentOutput | null;
  error: string | null;
};

const initialState: ModerationState = {
  result: null,
  error: null,
};

async function handleModerateContent(
  prevState: ModerationState,
  formData: FormData
): Promise<ModerationState> {
  const content = formData.get("content");
  if (!content || typeof content !== "string" || content.trim() === "") {
    return { ...initialState, error: "O conteúdo não pode estar vazio." };
  }
  try {
    const result = await moderateContent({ text: content });
    return { result, error: null };
  } catch (e: any) {
    console.error(e);
    return { ...initialState, error: e.message || "Falha ao moderar o conteúdo." };
  }
}


function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full md:w-auto">
      {pending ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
      Moderar Conteúdo
    </Button>
  );
}

export function ModerationTool() {
  const [state, formAction] = useFormState(handleModerateContent, initialState);
  const { toast } = useToast();

  useEffect(() => {
    if (state.error) {
      toast({
        variant: "destructive",
        title: "Erro de Moderação",
        description: state.error,
      });
    }
  }, [state.error, toast]);

  return (
    <form action={formAction} className="space-y-4">
      <Textarea
        name="content"
        placeholder="Cole o texto para moderação aqui..."
        rows={6}
        className="text-base"
        required
      />
      <div className="flex justify-end">
        <SubmitButton />
      </div>
      
      {state.result && (
        <Alert variant={state.result.isSafe ? "default" : "destructive"} className={state.result.isSafe ? "border-green-500" : ""}>
          {state.result.isSafe ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <XCircle className="h-4 w-4" />
          )}
          <AlertTitle className="font-headline text-lg">
            {state.result.isSafe ? "Conteúdo Aprovado" : "Conteúdo Reprovado"}
          </AlertTitle>
          <AlertDescription>
            {state.result.isSafe
              ? "Este conteúdo parece seguro para a comunidade."
              : `Razão: ${state.result.reason}`}
          </AlertDescription>
        </Alert>
      )}
    </form>
  );
}
