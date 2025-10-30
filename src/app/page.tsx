import { Suspense } from 'react';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import Link from 'next/link';
import { AboutUsSection } from '@/components/sections/about-us';
import { Eye, UserPlus, FileSignature, Wallet } from 'lucide-react';
import type { Metadata } from 'next';
import { ProjectList } from '@/components/public/ProjectList';
import { ProjectListSkeleton } from '@/components/public/ProjectListSkeleton';

export const metadata: Metadata = {
  title: 'Inversiones Inmobiliarias Exclusivas | Know Investment Group',
  description: 'Explora proyectos inmobiliarios curados por expertos, invierte con confianza y haz crecer tu patrimonio a través de oportunidades únicas en el sector inmobiliario.',
};


function Hero() {
  return (
    <section className="relative w-full h-[60vh] min-h-[400px] md:h-[70vh]">
       <Image
        src="https://picsum.photos/seed/main-hero/1800/1200"
        alt="Collage de oportunidades de inversión diversas"
        fill
        className="object-cover"
        priority
        data-ai-hint="investment collage"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/20" />
      <div className="relative container mx-auto flex h-full items-center justify-center text-center text-white px-4">
        <div className="max-w-3xl">
          <h1 className="text-4xl font-headline font-bold tracking-tight text-balance md:text-6xl lg:text-7xl">
            Tu Puerta de Entrada a Inversiones Inmobiliarias Exclusivas
          </h1>
          <p className="mt-6 max-w-2xl text-lg md:text-xl text-neutral-200 text-balance mx-auto">
            Explora proyectos curados por expertos, invierte con confianza y haz crecer tu patrimonio a través de oportunidades únicas en el sector inmobiliario.
          </p>
           <div className="mt-8">
            <Button size="lg" asChild>
              <Link href="/#projects">Explorar Proyectos</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

const HowItWorksStep = ({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) => (
    <div className="flex flex-col items-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary mb-4">
            {icon}
        </div>
        <h3 className="text-xl font-semibold">{title}</h3>
        <p className="mt-2 text-muted-foreground">{description}</p>
    </div>
);

function HowItWorksSection() {
    return (
        <section id="how-it-works" className="w-full py-12 md:py-24 lg:py-32">
            <div className="container px-4 md:px-6">
                <div className="flex flex-col items-center justify-center space-y-4 text-center">
                    <div className="space-y-2">
                        <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm">Nuestro Proceso</div>
                        <h2 className="text-3xl font-bold font-headline tracking-tighter sm:text-5xl text-balance">Invertir en 4 Simples Pasos</h2>
                        <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed text-balance">
                            Hemos diseñado un proceso transparente y sencillo para que puedas invertir con seguridad y confianza desde cualquier lugar.
                        </p>
                    </div>
                </div>
                <div className="mx-auto grid max-w-5xl items-start gap-12 py-12 sm:grid-cols-2 lg:grid-cols-4">
                    <HowItWorksStep 
                        icon={<Eye className="w-8 h-8" />} 
                        title="1. Explora"
                        description="Navega por nuestra selección de proyectos inmobiliarios curados por expertos y encuentra la oportunidad que mejor se adapte a tus metas."
                    />
                    <HowItWorksStep 
                        icon={<UserPlus className="w-8 h-8" />} 
                        title="2. Regístrate"
                        description="Crea tu cuenta en minutos. Una vez registrado, podrás acceder a toda la documentación y dar el siguiente paso para verificar tu perfil."
                    />
                    <HowItWorksStep 
                        icon={<FileSignature className="w-8 h-8" />} 
                        title="3. Invierte"
                        description="Realiza tu inversión a través de nuestra plataforma segura: completa la verificación, firma el contrato digitalmente y realiza el pago."
                    />
                    <HowItWorksStep 
                        icon={<Wallet className="w-8 h-8" />} 
                        title="4. Recibe"
                        description="Gestiona tu portafolio desde el dashboard. Recibe los rendimientos de tus inversiones y observa cómo crece tu patrimonio."
                    />
                </div>
            </div>
        </section>
    )
}


export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1">
        <Hero />
        <AboutUsSection />
        <HowItWorksSection />
        <section id="projects" className="w-full py-12 md:py-24 lg:py-32 bg-muted/40">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold font-headline tracking-tighter sm:text-5xl">Proyectos Activos</h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed text-balance">
                  Descubre las oportunidades de inversión que tenemos disponibles actualmente.
                </p>
              </div>
            </div>
            <div className="mx-auto max-w-5xl items-stretch gap-8 py-12">
               <Suspense fallback={<ProjectListSkeleton />}>
                  <ProjectList />
                </Suspense>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
