'use client';

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MoreHorizontal, Edit, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { KycStatus, User, UserWithAuth } from "@/lib/types";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { EditUserDialog } from './edit-user-dialog';

// Mapping for badge colors based on KYC status
const kycStatusVariantMap: Record<KycStatus, "default" | "secondary" | "outline" | "destructive"> = {
    Verified: "default",
    Pending: "secondary",
    Unverified: "outline",
    Rejected: "destructive",
};

export function UsersTable({ initialUsers }: { initialUsers: UserWithAuth[] }) {
    // State to manage the list of users, allowing for optimistic updates.
    const [users, setUsers] = useState(initialUsers);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<UserWithAuth | null>(null);
    const { toast } = useToast();

    /**
     * Handles opening the edit dialog for a specific user.
     * @param {UserWithAuth} user - The user object to edit.
     */
    const handleEdit = (user: UserWithAuth) => {
        console.log(`[UsersTable]: Opening edit dialog for user ${user.uid}`);
        setSelectedUser(user);
        setIsDialogOpen(true);
    };

    /**
     * Callback function executed when a user's profile is successfully updated.
     * It updates the local state to reflect the change immediately (optimistic update).
     * @param {User} updatedUser - The user object with the updated data.
     */
    const handleUpdate = (updatedUser: User) => {
        console.log(`[UsersTable]: Optimistically updating UI for user ${updatedUser.uid}`);
        setUsers(currentUsers =>
            currentUsers.map(u => (u.uid === updatedUser.uid ? { ...u, ...updatedUser } : u))
        );
        toast({
            title: "Usuario Actualizado",
            description: `Se ha actualizado el perfil de ${updatedUser.name}.`,
        });
    };

    return (
        <>
            <Card>
                <CardHeader>
                    <CardTitle>Todos los Usuarios</CardTitle>
                    <CardDescription>Lista completa de usuarios registrados.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Nombre</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Último Inicio de Sesión</TableHead>
                                <TableHead>Estado KYC</TableHead>
                                <TableHead>Rol</TableHead>
                                <TableHead><span className="sr-only">Acciones</span></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {users.map((user) => (
                                <TableRow key={user.uid}>
                                    <TableCell className="font-medium">{user.name}</TableCell>
                                    <TableCell>{user.email}</TableCell>
                                    <TableCell>
                                        {user.lastSignInTime
                                            ? formatDistanceToNow(new Date(user.lastSignInTime), { addSuffix: true, locale: es })
                                            : 'Nunca'}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={kycStatusVariantMap[user.kycStatus]}>{user.kycStatus}</Badge>
                                    </TableCell>
                                    <TableCell>{user.role}</TableCell>
                                    <TableCell>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button aria-haspopup="true" size="icon" variant="ghost">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                    <span className="sr-only">Toggle menu</span>
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                                                <DropdownMenuItem onSelect={() => handleEdit(user)}>
                                                    <Edit className="mr-2 h-4 w-4" /> Editar
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem className="text-destructive" disabled>
                                                    <Trash2 className="mr-2 h-4 w-4" /> Archivar (Próximamente)
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
            {/* The edit dialog is rendered here but only becomes visible when a user is selected. */}
            {selectedUser && (
                <EditUserDialog
                    isOpen={isDialogOpen}
                    setIsOpen={setIsDialogOpen}
                    user={selectedUser}
                    onUserUpdated={handleUpdate}
                />
            )}
        </>
    );
}
