
'use server';

import { getAllProjects } from "@/lib/data-service";
import type { Project } from "@/lib/types";
import { ProjectCard } from "./ProjectCard";

export async function ProjectList() {
    const allProjects = await getAllProjects();
    const publishedProjects = allProjects.filter(p => p.data.status === 'published');

    if (publishedProjects.length === 0) {
        return (
            <div className="text-center py-10 text-muted-foreground">
                <p>No hay proyectos disponibles en este momento. Vuelve a consultar pronto.</p>
            </div>
        );
    }
    
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {publishedProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
            ))}
        </div>
    );
}
