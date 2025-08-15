
'use client';

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  FacebookAuthProvider,
  OAuthProvider,
  PhoneAuthProvider,
  signInWithPhoneNumber,
  RecaptchaVerifier,
  ConfirmationResult,
  updateProfile
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { Terminal, LoaderCircle, Check, CircleX } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useFormState, useFormStatus } from "react-dom";
import { sendPasswordReset } from "@/app/actions/auth";
import { checkDisplayNameExists, checkEmailExists, createUserProfile } from "@/app/actions/users";
import { debounce } from "lodash";
import { cn } from "@/lib/utils";

// You can create your own SVG icons or use a library like lucide-react
const GoogleIcon = () => <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="w-5 h-5"><title>Google</title><path d="M12.48 10.92v3.28h7.84c-.24 1.84-.85 3.18-1.73 4.1-1.02 1.02-2.62 1.62-4.55 1.62-3.87 0-7-3.13-7-7s3.13-7 7-7c2.04 0 3.92.82 5.24 2.1l2.5-2.5C18.68 1.94 15.48 0 12.48 0 5.88 0 0 5.88 0 12.48s5.88 12.48 12.48 12.48c7.1 0 12.28-4.8 12.28-12.02 0-.76-.08-1.48-.2-2.16H12.48z"/></svg>;
const FacebookIcon = () => <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 fill-current"><title>Facebook</title><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>;
const AppleIcon = () => <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 fill-current"><title>Apple</title><path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.96 3.014-2.117 3.675-.536 9.156 1.649 12.132.95.732 2.064 1.624 3.486 1.612 1.375-.012 1.832-.686 3.424-.686s1.95.672 3.424.686c1.446.012 2.45-.82 3.397-1.57.88-.732 1.252-1.235 1.252-1.25s-2.03-1.41-2.03-3.834c0-2.22 1.68-3.33 1.74-3.37-.107-.027-2.91-1.12-2.937-3.447-.028-2.126 1.832-3.13 1.95-3.2.02-.008-2.04-1.25-3.83-1.15-.92.05-1.83.52-2.41.52zm-.034-4.83c.88-.042 1.74.52 2.22.52.48.014 1.48-.614 2.58-.537 1.25.042 2.58.747 3.398 1.935-1.02.66-2.16 1.1-3.414 1.05-1.51-.06-2.83-1-3.73-1.02-.92.014-1.91.562-2.58.562-1.223.014-2.53-1.02-3.56-2.11-.1-.12.44-.76 1.09-1.35s1.2-1.11 2.02-1.05z"/></svg>;


function PasswordResetDialog() {
    const { toast } = useToast();
    const [state, formAction] = useFormState(sendPasswordReset, { success: false, error: null, message: null });
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (state.error) {
            toast({ variant: 'destructive', title: 'Erro', description: state.error });
        }
        if (state.success) {
            toast({ title: 'Sucesso', description: state.message });
            setOpen(false); // Close dialog on success
        }
    }, [state, toast]);
    
    function SubmitButton() {
        const { pending } = useFormStatus();
        return (
            <Button type="submit" disabled={pending} className="w-full">
                 {pending && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                Enviar Link
            </Button>
        )
    }

    return (
        <AlertDialog open={open} onOpenChange={setOpen}>
            <AlertDialogTrigger asChild>
                <Button variant="link" className="p-0 h-auto text-sm">Esqueceu a senha?</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                 <form action={formAction}>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Redefinir Senha</AlertDialogTitle>
                        <AlertDialogDescription>
                            Digite seu email abaixo. Se uma conta existir, enviaremos um link para você redefinir sua senha.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <div className="py-4">
                        <Label htmlFor="reset-email">Email</Label>
                        <Input id="reset-email" name="email" type="email" placeholder="seu@email.com" required />
                    </div>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <SubmitButton />
                    </AlertDialogFooter>
                </form>
            </AlertDialogContent>
        </AlertDialog>
    );
}

// --- Validation State ---
type ValidationStatus = 'idle' | 'checking' | 'valid' | 'invalid';
interface ValidationState {
    status: ValidationStatus;
    message: string | null;
}
const initialValidationState: ValidationState = { status: 'idle', message: null };

export function Auth({ dictionary }: { dictionary: any }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  
  const [error, setError] = useState<string | null>(null);
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [otpSent, setOtpSent] = useState(false);

  // --- Real-time validation states ---
  const [emailValidation, setEmailValidation] = useState<ValidationState>(initialValidationState);
  const [nameValidation, setNameValidation] = useState<ValidationState>(initialValidationState);

  // --- Debounced Checkers ---
  const checkEmail = useCallback(debounce(async (value: string) => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        setEmailValidation({ status: 'invalid', message: 'Por favor, insira um email válido.' });
        return;
    }
    setEmailValidation({ status: 'checking', message: null });
    const { exists } = await checkEmailExists(value);
    setEmailValidation({
        status: exists ? 'invalid' : 'valid',
        message: exists ? 'Este email já está em uso.' : null
    });
  }, 500), []);

  const checkName = useCallback(debounce(async (value: string) => {
    if (value.length < 3) {
        setNameValidation({ status: 'invalid', message: 'O nome deve ter pelo menos 3 caracteres.' });
        return;
    }
    setNameValidation({ status: 'checking', message: null });
    const { exists } = await checkDisplayNameExists(value);
    setNameValidation({
        status: exists ? 'invalid' : 'valid',
        message: exists ? 'Este nome de exibição já está em uso.' : null
    });
  }, 500), []);

  // --- Use Effects for Validation ---
  useEffect(() => {
    if (email) checkEmail(email);
  }, [email, checkEmail]);

  useEffect(() => {
    if (displayName) checkName(displayName);
  }, [displayName, checkName]);
  

  useEffect(() => {
    if (user && !loading) {
      router.push('/');
    }
    // Set up reCAPTCHA verifier
    if (typeof window !== 'undefined' && !window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
            'size': 'invisible',
            'callback': (response: any) => {
              // reCAPTCHA solved, allow signInWithPhoneNumber.
            }
        });
    }
  }, [user, loading, router]);
  
  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (emailValidation.status !== 'valid' || nameValidation.status !== 'valid') {
        setError("Por favor, corrija os erros antes de continuar.");
        return;
    }
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      // Set the display name for the new user in Firebase Auth
      await updateProfile(userCredential.user, { displayName });
      // Create the user profile document in Firestore
      await createUserProfile(userCredential.user.uid, { name: displayName, email: email });

      toast({ title: "Conta criada com sucesso!", description: "Você será redirecionado." });
    } catch (error: any) {
      setError(error.message);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await signInWithEmailAndPassword(auth, email, password);
       toast({ title: "Login bem-sucedido!", description: "Você será redirecionado." });
    } catch (error: any) {
      setError(error.message);
    }
  };

  const handleSocialSignIn = async (providerName: 'google' | 'facebook' | 'apple') => {
      let provider;
      switch(providerName) {
          case 'google': provider = new GoogleAuthProvider(); break;
          case 'facebook': provider = new FacebookAuthProvider(); break;
          case 'apple': provider = new OAuthProvider('apple.com'); break;
      }
      try {
        await signInWithPopup(auth, provider);
        toast({ title: "Login bem-sucedido!", description: "Você será redirecionado." });
      } catch (error: any) {
        setError(error.message);
      }
  }

  const handlePhoneSignIn = async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);
      try {
        const appVerifier = window.recaptchaVerifier;
        const result = await signInWithPhoneNumber(auth, `+55${phone}`, appVerifier);
        setConfirmationResult(result);
        setOtpSent(true);
        toast({ title: "Código SMS enviado!", description: "Por favor, insira o código recebido."});
      } catch (error: any) {
        setError(error.message);
        console.error(error);
         // Reset reCAPTCHA
        window.recaptchaVerifier.render().then((widgetId: any) => {
            // @ts-ignore
            if (typeof grecaptcha !== 'undefined') {
                grecaptcha.reset(widgetId);
            }
        });
      }
  }

  const handleOtpVerify = async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);
      if (!confirmationResult) {
          setError("Nenhum resultado de confirmação encontrado.");
          return;
      }
      try {
          await confirmationResult.confirm(otp);
          toast({ title: "Login com telefone bem-sucedido!" });
      } catch (error: any) {
        setError(error.message);
      }
  }
  
  const ValidationIndicator = ({ state }: { state: ValidationState }) => {
    if (state.status === 'checking') return <LoaderCircle className="h-4 w-4 text-muted-foreground animate-spin" />;
    if (state.status === 'valid') return <Check className="h-4 w-4 text-green-500" />;
    if (state.status === 'invalid') return <CircleX className="h-4 w-4 text-red-500" />;
    return null;
  };


  if (loading) {
      return <div>Carregando...</div>
  }

  return (
    <Card className="w-full max-w-md">
        <CardHeader>
            <CardTitle className="font-headline text-2xl text-primary">Acesse sua Conta</CardTitle>
            <CardDescription>Bem-vindo(a) de volta ao Povo da Bahia.</CardDescription>
        </CardHeader>
        <CardContent>
            {error && (
                <Alert variant="destructive" className="mb-4">
                    <Terminal className="h-4 w-4" />
                    <AlertTitle>Erro de Autenticação</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}
            <Tabs defaultValue="email">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="email">Email</TabsTrigger>
                    <TabsTrigger value="phone">Telefone</TabsTrigger>
                </TabsList>
                
                {/* EMAIL AND PASSWORD TABS */}
                <TabsContent value="email">
                     <Tabs defaultValue="signin">
                        <TabsList className="grid w-full grid-cols-2 mt-4">
                            <TabsTrigger value="signin">Entrar</TabsTrigger>
                            <TabsTrigger value="signup">Criar Conta</TabsTrigger>
                        </TabsList>
                        <TabsContent value="signin" className="space-y-4 pt-4">
                            <form onSubmit={handleSignIn} className="space-y-4">
                                <div className="space-y-1">
                                    <Label htmlFor="signin-email">Email</Label>
                                    <Input id="signin-email" type="email" placeholder="seu@email.com" value={email} onChange={e => setEmail(e.target.value)} required />
                                </div>
                                <div className="space-y-1">
                                    <Label htmlFor="signin-password">Senha</Label>
                                    <Input id="signin-password" type="password" placeholder="Sua senha" value={password} onChange={e => setPassword(e.target.value)} required />
                                </div>
                                <div className="text-right">
                                    <PasswordResetDialog />
                                </div>
                                <Button type="submit" className="w-full bg-accent hover:bg-accent/90">Entrar</Button>
                            </form>
                        </TabsContent>
                        <TabsContent value="signup" className="space-y-4 pt-4">
                            <form onSubmit={handleSignUp} className="space-y-4">
                                <div className="space-y-1">
                                    <Label htmlFor="signup-name">Nome de Exibição</Label>
                                    <div className="relative">
                                        <Input id="signup-name" type="text" placeholder="Como você quer ser chamado(a)" value={displayName} onChange={e => setDisplayName(e.target.value)} required />
                                        <div className="absolute inset-y-0 right-3 flex items-center"><ValidationIndicator state={nameValidation} /></div>
                                    </div>
                                    {nameValidation.status === 'invalid' && <p className="text-xs text-red-500">{nameValidation.message}</p>}
                                </div>
                                <div className="space-y-1">
                                    <Label htmlFor="signup-email">Email</Label>
                                     <div className="relative">
                                        <Input id="signup-email" type="email" placeholder="seu@email.com" value={email} onChange={e => setEmail(e.target.value)} required />
                                        <div className="absolute inset-y-0 right-3 flex items-center"><ValidationIndicator state={emailValidation} /></div>
                                     </div>
                                    {emailValidation.status === 'invalid' && <p className="text-xs text-red-500">{emailValidation.message}</p>}
                                </div>
                                <div className="space-y-1">
                                    <Label htmlFor="signup-password">Senha</Label>
                                    <Input id="signup-password" type="password" placeholder="Crie uma senha forte" value={password} onChange={e => setPassword(e.target.value)} required />
                                </div>
                                <Button type="submit" className="w-full bg-accent hover:bg-accent/90" disabled={emailValidation.status !== 'valid' || nameValidation.status !== 'valid'}>Criar Conta</Button>
                            </form>
                        </TabsContent>
                    </Tabs>

                    <div className="relative my-4">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-background px-2 text-muted-foreground">Ou continue com</span>
                        </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                        <Button variant="outline" onClick={() => handleSocialSignIn('google')}><GoogleIcon/></Button>
                        <Button variant="outline" onClick={() => handleSocialSignIn('facebook')}><FacebookIcon/></Button>
                        <Button variant="outline" onClick={() => handleSocialSignIn('apple')}><AppleIcon/></Button>
                    </div>

                </TabsContent>
                
                {/* PHONE TAB */}
                <TabsContent value="phone" className="space-y-4 pt-4">
                    {!otpSent ? (
                        <form onSubmit={handlePhoneSignIn} className="space-y-4">
                             <div className="space-y-1">
                                <Label htmlFor="phone">Número de Telefone (com DDD)</Label>
                                <Input id="phone" type="tel" placeholder="Ex: 71999998888" value={phone} onChange={e => setPhone(e.target.value)} required />
                            </div>
                            <Button type="submit" className="w-full bg-accent hover:bg-accent/90">Enviar Código</Button>
                        </form>
                    ) : (
                         <form onSubmit={handleOtpVerify} className="space-y-4">
                             <div className="space-y-1">
                                <Label htmlFor="otp">Código SMS</Label>
                                <Input id="otp" type="text" placeholder="123456" value={otp} onChange={e => setOtp(e.target.value)} required />
                            </div>
                            <Button type="submit" className="w-full bg-accent hover:bg-accent/90">Verificar Código</Button>
                        </form>
                    )}
                </TabsContent>
            </Tabs>
        </CardContent>
    </Card>
  )
}
