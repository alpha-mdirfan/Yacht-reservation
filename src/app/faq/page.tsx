
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
// import { generalFaqs } from "@/lib/faq-data"; // This import is broken, file does not exist
const generalFaqs: { title: string; faqs: { question: string; answer: string }[] }[] = []; // Temporary fix: Use an empty array to prevent build failure
import { HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import type { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'Preguntas Frecuentes',
    description: 'Encuentra respuestas a preguntas comunes sobre cómo invertir con nosotros, el proceso, la rentabilidad y los aspectos legales.',
  };
}

export default function FaqPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": generalFaqs.flatMap(section => 
      section.faqs.map(faq => ({
        "@type": "Question",
        "name": faq.question,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": faq.answer
        }
      }))
    )
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
       <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      <Header />
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <h1 className="text-3xl font-bold font-headline tracking-tighter sm:text-5xl text-balance">
                  Preguntas Frecuentes Generales
                </h1>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed text-balance">
                  Encuentre respuestas a preguntas comunes sobre cómo invertir con nosotros y el funcionamiento de la plataforma.
                </p>
              </div>
            </div>
            <div className="mx-auto max-w-3xl py-12 space-y-8">
              {generalFaqs.map((section, sectionIndex) => (
                <div key={sectionIndex}>
                  <h2 className="text-2xl font-bold font-headline mb-4">{section.title}</h2>
                  <Accordion type="single" collapsible className="w-full">
                    {section.faqs.map((faq, faqIndex) => (
                      <AccordionItem value={`item-${sectionIndex}-${faqIndex}`} key={faqIndex}>
                        <AccordionTrigger className="text-left">
                          <div className='flex items-center gap-2'>
                            <HelpCircle className='h-5 w-5 text-primary shrink-0'/>
                            <span>{faq.question}</span>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="text-base">
                          {faq.answer}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </div>
              ))}
               {generalFaqs.length === 0 && (
                <div className="text-center text-muted-foreground">
                  No hay preguntas frecuentes para mostrar en este momento.
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Call to Action Section */}
        <section className="w-full py-12 md:py-24 lg:py-32 bg-muted/40">
            <div className="container grid items-center justify-center gap-4 px-4 text-center md:px-6">
                <div className="space-y-3">
                    <h2 className="text-3xl font-bold font-headline tracking-tighter md:text-4xl/tight text-balance">
                        ¿Tienes todo claro?
                    </h2>
                    <p className="mx-auto max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed text-balance">
                        Es el momento de poner tu conocimiento en acción. Explora nuestras oportunidades de inversión y comienza a construir tu futuro financiero.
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
