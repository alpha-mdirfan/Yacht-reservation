
import Image from 'next/image';
import { Search, TrendingUp, Zap } from 'lucide-react';

export function AboutUsSection() {
    return (
        <section id="about" className="w-full py-12 md:py-24 lg:py-32">
            <div className="container px-4 md:px-6">
                <div className="grid gap-10 lg:grid-cols-2 lg:gap-16 items-center">
                    <div className="space-y-4">
                        <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm">Quiénes Somos</div>
                        <h2 className="text-3xl font-bold font-headline tracking-tighter sm:text-4xl md:text-5xl text-balance">
                           Know Investment Group (KIG): Tu Puerta a la Inversión Inmobiliaria Global, Curada y Rentable
                        </h2>
                        <p className="text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                           KIG es un Launchpad Digital para la Inversión Inmobiliaria que redefine el acceso a un portafolio de activos globales. Hemos diseñado una plataforma para que la creciente clase media alta pueda invertir en proyectos de primer nivel con montos accesibles.
                        </p>
                         <p className="text-muted-foreground md:text-lg">
                           Nuestro modelo de negocio ultra-lean y escalable es nuestra mayor ventaja competitiva y un beneficio directo para ti, el inversionista. Al eliminar los altos costos fijos, podemos enfocarnos en lo que realmente importa:
                        </p>
                         <ul className="grid gap-4 mt-6">
                            <li className="flex items-start gap-4">
                                <Search className="h-8 w-8 text-primary shrink-0 mt-1" />
                                <div>
                                    <h3 className="font-semibold">Curación Experta</h3>
                                    <p className="text-sm text-muted-foreground">Realizamos un riguroso due diligence para filtrar y seleccionar solo las mejores oportunidades del mercado.</p>
                                </div>
                            </li>
                             <li className="flex items-start gap-4">
                                <TrendingUp className="h-8 w-8 text-primary shrink-0 mt-1" />
                                <div>
                                    <h3 className="font-semibold">Precios Competitivos</h3>
                                    <p className="text-sm text-muted-foreground">Nuestra eficiencia operativa nos permite conseguir y trasladar las mejores condiciones y precios de inversión directamente a ti.</p>
                                </div>
                            </li>
                             <li className="flex items-start gap-4">
                                <Zap className="h-8 w-8 text-primary shrink-0 mt-1" />
                                <div>
                                    <h3 className="font-semibold">Agilidad y Oportunidad</h3>
                                    <p className="text-sm text-muted-foreground">Lanzamos proyectos rápidamente, asegurando que tengas acceso constante a nuevas oportunidades de inversión.</p>
                                </div>
                            </li>
                        </ul>
                    </div>
                    <div className="relative h-[400px] lg:h-[500px] rounded-xl overflow-hidden shadow-md">
                        <Image
                            src="https://picsum.photos/seed/about-us/800/1000"
                            alt="Equipo de KIG en una reunión"
                            fill
                            className="object-cover"
                            data-ai-hint="business team meeting"
                        />
                         <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                    </div>
                </div>
            </div>
        </section>
    );
}

    
    