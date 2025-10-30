
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Briefcase, Coins, BarChart, Mic } from 'lucide-react';
import { RegisterInterestForm } from '@/components/register-interest-form';

const FeatureCard = ({ icon, title, children }: { icon: React.ReactNode, title: string, children: React.ReactNode }) => (
    <div className="flex items-start gap-4 p-6 rounded-lg bg-muted/50">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
            {icon}
        </div>
        <div>
            <h3 className="text-lg font-semibold">{title}</h3>
            <p className="mt-1 text-muted-foreground">{children}</p>
        </div>
    </div>
);


export function DeveloperSection() {
    return (
        <>
            {/* Hero Section */}
            <section className="relative w-full py-24 md:py-32 lg:py-40 bg-muted/40">
                <div className="absolute inset-0 opacity-10">
                    <Image 
                        src="https://picsum.photos/seed/developer-hero/1800/1200" 
                        alt="Un desarrollador revisando planos de construcción" 
                        fill 
                        className="object-cover"
                        data-ai-hint="developer construction blueprints"
                    />
                </div>
                <div className="container relative px-4 md:px-6">
                    <div className="max-w-3xl text-center mx-auto">
                        <h1 className="text-4xl font-bold font-headline tracking-tighter sm:text-5xl md:text-6xl text-balance">
                            Para Desarrolladores Inmobiliarios
                        </h1>
                        <p className="mt-6 text-lg md:text-xl text-muted-foreground text-balance">
                            ¿Eres un desarrollador con un proyecto visionario y buscas el socio financiero y estratégico adecuado? KIG te conecta con una red de inversionistas calificados y facilita la financiación que necesitas.
                        </p>
                        <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
                             <RegisterInterestForm isDeveloperForm={true}>
                                <Button size="lg">Contacta con Nosotros</Button>
                            </RegisterInterestForm>
                            <Button size="lg" variant="outline" asChild>
                                <Link href="/admin">Acceso al Back-Office</Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Why Partner Section */}
            <section className="w-full py-16 md:py-24">
                <div className="container px-4 md:px-6">
                    <div className="flex flex-col items-center justify-center space-y-4 text-center">
                        <div className="space-y-2">
                            <h2 className="text-3xl font-bold font-headline tracking-tighter sm:text-5xl text-balance">¿Por qué asociarte con KIG?</h2>
                            <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed text-balance">
                                Somos más que una fuente de financiación; somos tu socio estratégico para el éxito.
                            </p>
                        </div>
                    </div>
                    <div className="mx-auto grid max-w-5xl items-stretch gap-8 py-12 md:grid-cols-2">
                        <FeatureCard icon={<Briefcase className="w-6 h-6" />} title="Experiencia Comprobada">
                            Hemos participado en más de 15 proyectos inmobiliarios exitosos tanto en Colombia como en Estados Unidos. Nuestra experiencia y trayectoria son un aval para tu proyecto.
                        </FeatureCard>
                         <FeatureCard icon={<Coins className="w-6 h-6" />} title="Acceso a Capital Privado">
                           Hemos levantado capital para proyectos que hoy están valorados en más de $800 millones de dólares. Con KIG, accedes a una fuente de capital sólida y confiable.
                        </FeatureCard>
                         <FeatureCard icon={<BarChart className="w-6 h-6" />} title="Modelo de Financiamiento Eficiente">
                            Utilizando un modelo de derechos fiduciarios, estructuramos la inversión de forma segura y transparente a través de entidades reguladas como Alianza Fiduciaria S.A. Esto te permite concentrarte en lo que mejor sabes hacer: construir y desarrollar.
                        </FeatureCard>
                         <FeatureCard icon={<Mic className="w-6 h-6" />} title="Marketing y Contenido de Valor">
                            A diferencia de otros, no solo somos una plataforma de inversión. Somos tu socio de marketing. Utilizamos una estrategia de contenido de valor y una marca personal sólida para atraer y educar a los inversionistas, asegurando que tu proyecto llegue a la audiencia correcta.
                        </FeatureCard>
                    </div>
                </div>
            </section>

             {/* Process Section */}
            <section className="w-full py-12 md:py-24 lg:py-32 bg-muted/40">
                <div className="container grid items-center justify-center gap-4 px-4 text-center md:px-6">
                    <div className="space-y-3">
                        <h2 className="text-3xl font-bold font-headline tracking-tighter md:text-4xl/tight text-balance">
                           Un Proceso Simple y Transparente
                        </h2>
                        <p className="mx-auto max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed text-balance">
                            Analizamos tu proyecto, validamos su viabilidad y lo estructuramos para nuestra comunidad de inversionistas. Trabajemos juntos para llevar tu proyecto al siguiente nivel.
                        </p>
                    </div>
                    <div className="mx-auto w-full max-w-sm">
                         <RegisterInterestForm isDeveloperForm={true}>
                            <Button size="lg">Inicia la Conversación</Button>
                        </RegisterInterestForm>
                    </div>
                </div>
            </section>
        </>
    );
}
