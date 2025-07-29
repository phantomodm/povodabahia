
'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { getUserProfile, updateUserProfile } from '@/app/actions/users';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { LoaderCircle } from 'lucide-react';

export default function ProfilePage() {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [profile, setProfile] = useState<any>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    if (user) {
      const fetchProfile = async () => {
        setLoadingProfile(true);
        const userProfile = await getUserProfile(user.uid);
        setProfile(userProfile);
        setLoadingProfile(false);
      };
      fetchProfile();
    } else if (!authLoading) {
      setLoadingProfile(false);
    }
  }, [user, authLoading]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsPending(true);
    const formData = new FormData(event.currentTarget);
    const result = await updateUserProfile(formData);
    if (result.error) {
      toast({ title: 'Erro ao Salvar', description: result.error, variant: 'destructive' });
    } else {
      toast({ title: 'Perfil Atualizado!', description: 'Suas informações foram salvas com sucesso.' });
    }
    setIsPending(false);
  };

  const isLoading = authLoading || loadingProfile;

  if (isLoading) {
    return (
      <div className="p-4 md:p-8 max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-6">
          <Skeleton className="h-24 w-24 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
        </div>
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (!user || !profile) {
    return (
      <div className="p-4 text-center">
        <p>Não foi possível carregar o perfil. Por favor, faça login.</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-2xl mx-auto space-y-6">
      <CardHeader className="p-0">
        <CardTitle className="text-3xl font-headline text-primary">Editar Perfil</CardTitle>
        <CardDescription>Atualize suas informações pessoais e de exibição.</CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardContent className="pt-6 space-y-6">
            <div className="flex items-center gap-6">
              <Avatar className="h-24 w-24">
                <AvatarImage src={user.photoURL || undefined} />
                <AvatarFallback className="text-3xl">{profile.name?.[0] || user.email?.[0]}</AvatarFallback>
              </Avatar>
              <div>
                <h2 className="text-2xl font-bold">{profile.name || 'Usuário'}</h2>
                <p className="text-sm text-muted-foreground">{user.email}</p>
                <p className="text-xs text-primary font-semibold mt-1 uppercase">
                  Plano {profile.subscriptionTier || 'Gratuito'}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Nome de Exibição</Label>
              <Input id="name" name="name" defaultValue={profile.name || ''} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">Sua Bio</Label>
              <Textarea
                id="bio"
                name="bio"
                defaultValue={profile.bio || ''}
                placeholder="Conte um pouco sobre você para a comunidade..."
                rows={4}
              />
            </div>
          </CardContent>
        </Card>
        <div className="mt-6 flex justify-end">
          <Button type="submit" disabled={isPending}>
            {isPending && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
            Salvar Alterações
          </Button>
        </div>
      </form>
    </div>
  );
}
