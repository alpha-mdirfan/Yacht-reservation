'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getAllProjects as fetchAllProjects } from "@/lib/data-service";
import Link from "next/link";
import { MoreHorizontal, PlusCircle, Eye, Loader2, Archive } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ProjectStatus, Project } from "@/lib/types";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { useAuth } from '@/context/auth-provider';
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { archiveProject } from '@/app/actions';
import { useRouter } from 'next/navigation';

const statusVariantMap: Record<ProjectStatus, "default" | "secondary" | "outline" | "destructive"> = {
    published: "default",
    pending_approval: "secondary",
    draft: "outline",
    archived: "destructive"
};

const statusTextMap: Record<ProjectStatus, string> = {
    published: "Publicado",
    pending_approval: "Pendiente",
    draft: "Borrador",
    archived: "Archivado"
};

function ProjectsTable() {
    const { user } = useAuth();
    const router = useRouter();
    const { toast } = useToast();
    const [projects, setProjects] = useState<Project[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isArchiving, setIsArchiving] = useState<string | null>(null);

    const loadProjects = useCallback(async () => {
        setIsLoading(true);
        console.log("[AdminProjectsPage]: Fetching all projects...");
        try {
            const fetchedProjects = await fetchAllProjects();
            setProjects(fetchedProjects);
            console.log(`[AdminProjectsPage]: Successfully fetched ${fetchedProjects.length} projects.`);
        } catch (error) {
            console.error("[AdminProjectsPage]: Failed to fetch projects", error);
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'No se pudieron cargar los proyectos.'
            });
        } finally {
            setIsLoading(false);
        }
    }, [toast]);
    
    useEffect(() => {
        loadProjects();
    }, [loadProjects]);
    
    const handleArchive = async (projectId: string, projectTitle: string) => {
        if (!user) return;
        setIsArchiving(projectId);
        const result = await archiveProject({ projectId, updaterId: user.uid });
        setIsArchiving(null);

        if (result.success) {
            toast({
                title: "Proyecto Archivado",
                description: `El proyecto "${projectTitle}" ha sido movido al archivo.`,
            });
            // Optimistic update
            setProjects(currentProjects => currentProjects.filter(p => p.id !== projectId));
            router.refresh();
        } else {
            toast({
                variant: 'destructive',
                title: "Error al archivar",
                description: result.error || "No se pudo archivar el proyecto.",
            });
        }
    };
    
    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Todos los Proyectos</CardTitle>
                <CardDescription>Lista completa de proyectos activos y en borrador.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Título del Proyecto</TableHead>
                            <TableHead>Estado</TableHead>
                            <TableHead className="hidden md:table-cell">Inversión Mínima</TableHead>
                            <TableHead className="hidden md:table-cell">Ubicación</TableHead>
                            <TableHead>
                                <span className="sr-only">Acciones</span>
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {projects.length > 0 ? (
                            projects.map((project) => (
                                <TableRow key={project.id}>
                                    <TableCell className="font-medium">{project.data.title}</TableCell>
                                    <TableCell>
                                        <Badge variant={project.data.status ? statusVariantMap[project.data.status] : 'outline'}>
                                            {project.data.status ? statusTextMap[project.data.status] : 'Indefinido'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="hidden md:table-cell">
                                        ${(project.data.minimumInvestment || 0).toLocaleString('es-CO')}
                                    </TableCell>
                                    <TableCell className="hidden md:table-cell">{project.data.location}</TableCell>
                                    <TableCell>
                                        <AlertDialog>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button aria-haspopup="true" size="icon" variant="ghost">
                                                        {isArchiving === project.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <MoreHorizontal className="h-4 w-4" />}
                                                        <span className="sr-only">Toggle menu</span>
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                                                    <DropdownMenuItem asChild>
                                                        <Link href={`/admin/proyectos/${project.id}`}>Editar</Link>
                                                    </DropdownMenuItem>
                                                    {project.data.slug && (
                                                         <DropdownMenuItem asChild>
                                                            <Link href={`/proyectos/${project.data.slug}?preview=true`} target="_blank">
                                                                <Eye className="mr-2 h-4 w-4" /> Previsualizar
                                                            </Link>
                                                        </DropdownMenuItem>
                                                    )}
                                                    <DropdownMenuSeparator />
                                                    <AlertDialogTrigger asChild>
                                                        <DropdownMenuItem className="text-destructive" onSelect={(e) => e.preventDefault()}>
                                                            <Archive className="mr-2 h-4 w-4" /> Archivar
                                                        </DropdownMenuItem>
                                                    </AlertDialogTrigger>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                            <AlertDialogContent>
                                                <AlertDialogHeader>
                                                    <AlertDialogTitle>¿Estás seguro de archivar este proyecto?</AlertDialogTitle>
                                                    <AlertDialogDescription>
                                                        Esta acción no borrará el proyecto permanentemente, pero lo ocultará de la lista principal y del sitio público. Podrás recuperarlo más tarde.
                                                    </AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                                    <AlertDialogAction onClick={() => handleArchive(project.id, project.data.title)} className="bg-destructive hover:bg-destructive/90">
                                                        Sí, archivar
                                                    </AlertDialogAction>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center">
                                    No se encontraron proyectos. Crea el primero para empezar.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}


export default function AdminProjectsPage() {
    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold">Gestión de Proyectos</h1>
                    <p className="text-muted-foreground">Crea, edita y administra todos los proyectos de la plataforma.</p>
                </div>
                <Button asChild>
                    <Link href="/admin/proyectos/nuevo">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Crear Nuevo Proyecto
                    </Link>
                </Button>
            </div>
             <ProjectsTable />
        </div>
    );
}
