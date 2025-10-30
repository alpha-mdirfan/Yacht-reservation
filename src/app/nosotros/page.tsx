
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Users, ShieldCheck, TrendingUp, Lightbulb, BarChart } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { AboutUsSection } from "@/components/sections/about-us";
import type { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'Quiénes Somos',
    description: 'KIG es un Launchpad Digital para la Inversión Inmobiliaria que redefine el acceso a un portafolio de activos globales, curados y rentables.',
  };
}


const ValueCard = ({ icon, title, children }: { icon: React.ReactNode, title: string, children: React.ReactNode }) => (
    <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
            {icon}
        </div>
        <div>
            <h3 className="text-lg font-semibold">{title}</h3>
            <p className="mt-1 text-muted-foreground">{children}</p>
        </div>
    </div>
);


export default function NosotrosPage() {
    const organizationSchema = {
        "@context": "https://schema.org",
        "@type": "Organization",
        "name": "Know Investment Group",
        "url": "https://www.knowinvestmentgroup.com",
        "logo": "/kig_logo_round.png",
        "description": "KIG es un Launchpad Digital para la Inversión Inmobiliaria que redefine el acceso a un portafolio de activos globales, curados y rentables."
      };

  return (
    <div className="flex flex-col min-h-screen bg-background">
       <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
      <Header />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative w-full py-24 md:py-32 lg:py-40 bg-muted/40">
           <div className="absolute inset-0 opacity-10">
                <Image 
                    src="https://picsum.photos/seed/kig-about/1800/1200" 
                    alt="Oficina moderna" 
                    fill 
                    className="object-cover"
                    data-ai-hint="modern office background"
                />
           </div>
           <div className="container relative px-4 md:px-6">
                <div className="max-w-3xl text-center mx-auto">
                    <h1 className="text-4xl font-bold font-headline tracking-tighter sm:text-5xl md:text-6xl text-balance">
                        Know Investment Group (KIG): La Puerta a la Inversión Inmobiliaria Global, Curada y Rentable
                    </h1>
                    <p className="mt-6 text-lg md:text-xl text-muted-foreground text-balance">
                        KIG es un Launchpad Digital para la Inversión Inmobiliaria que redefine el acceso a un portafolio de activos globales. Hemos diseñado una plataforma para que la creciente clase media alta pueda invertir en proyectos de primer nivel con montos accesibles.
                    </p>
                </div>
            </div>
        </section>

        {/* Modelo de Negocio Section */}
        <AboutUsSection />

        {/* Propuesta de Valor Section */}
        <section className="w-full py-16 md:py-24 bg-background">
            <div className="container px-4 md:px-6">
                <div className="flex flex-col items-center justify-center space-y-4 text-center">
                    <div className="space-y-2">
                        <h2 className="text-3xl font-bold font-headline tracking-tighter sm:text-5xl text-balance">Nuestra Propuesta de Valor para Inversionistas</h2>
                        <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed text-balance">
                            Estos son los pilares que guían cada una de nuestras decisiones y acciones para beneficiarte.
                        </p>
                    </div>
                </div>
                <div className="mx-auto grid max-w-5xl items-start gap-12 py-12 md:grid-cols-2">
                    <ValueCard icon={<Users className="h-6 w-6" />} title="Diversificación y Acceso">
                        Te ofrecemos la posibilidad de diversificar tu portafolio en múltiples tipos de activos inmobiliarios y geografías, sin las altas barreras de entrada.
                    </ValueCard>
                     <ValueCard icon={<BarChart className="h-6 w-6" />} title="Transparencia Total">
                        Toda la información detallada de cada proyecto está a tu disposición en la plataforma, permitiéndote tomar decisiones informadas y con total transparencia.
                    </ValueCard>
                     <ValueCard icon={<ShieldCheck className="h-6 w-6" />} title="Confianza y Credibilidad">
                        La reputación de nuestra marca y la trayectoria del fundador actúan como un sello de calidad. Tu confianza es nuestro activo más valioso.
                    </ValueCard>
                     <ValueCard icon={<Lightbulb className="h-6 w-6" />} title="Visión a Futuro">
                        Estamos a la vanguardia de la innovación, con una hoja de ruta clara hacia la fraccionalización y la tokenización de activos.
                    </ValueCard>
                     <ValueCard icon={<TrendingUp className="h-6 w-6" />} title="Protección de tu Capital">
                        Nos enfocamos en la preservación y el crecimiento sostenible de tu inversión. En Colombia, nuestra estructura se ancla en la fiducia inmobiliaria, un vehículo legal robusto que protege tu inversión.
                    </ValueCard>
                </div>
            </div>
        </section>

        {/* Call to Action Section */}
        <section className="w-full py-12 md:py-24 lg:py-32">
            <div className="container grid items-center justify-center gap-4 px-4 text-center md:px-6">
                <div className="space-y-3">
                    <h2 className="text-3xl font-bold font-headline tracking-tighter md:text-4xl/tight text-balance">
                        ¿Listo para dar el siguiente paso?
                    </h2>
                    <p className="mx-auto max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed text-balance">
                        Descubre las oportunidades de inversión que hemos seleccionado para ti y comienza a construir tu patrimonio hoy mismo.
                    </p>
                </div>
                <div className="mx-auto w-full max-w-sm">
                    <Button size="lg" asChild>
                        <Link href="/#projects">Explorar Proyectos Ahora</Link>
                    </Button>
                </div>
            </div>
        </section>

      </main>
      <Footer />
    </div>
  );
}
