
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getAllUsers } from "@/app/actions/users";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, ShieldAlert } from "lucide-react";

export default async function AdminUsersPage() {
    const { data: users, error } = await getAllUsers();
    
    if (error) {
        return (
            <div className="p-4 md:p-6">
                <p className="text-destructive">Erro ao carregar usuários: {error}</p>
            </div>
        )
    }

    return (
        <div className="p-4 md:p-6 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Gerenciamento de Usuários</CardTitle>
                    <CardDescription>
                        Visualize e gerencie todos os usuários registrados na plataforma.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Usuário</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Verificado</TableHead>
                                <TableHead>Plano</TableHead>
                                <TableHead>Último Login</TableHead>
                                <TableHead>UID</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {users && users.map((user) => (
                                <TableRow key={user.uid}>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <Avatar>
                                                <AvatarImage src={user.photoURL || undefined} />
                                                <AvatarFallback>{user.displayName?.charAt(0) || user.email?.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                            <span className="font-medium">{user.displayName}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>{user.email}</TableCell>
                                    <TableCell>
                                        {user.emailVerified ? (
                                            <Badge variant="secondary" className="text-green-600 border-green-500/50">
                                                <CheckCircle2 className="mr-1 h-3 w-3" />
                                                Verificado
                                            </Badge>
                                        ) : (
                                            <Badge variant="destructive">
                                                <ShieldAlert className="mr-1 h-3 w-3" />
                                                Não Verificado
                                            </Badge>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={user.subscriptionTier === 'premium' ? 'default' : 'secondary'}>
                                            {user.subscriptionTier}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>{user.lastSignInTime}</TableCell>
                                    <TableCell className="font-mono text-xs">{user.uid}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
