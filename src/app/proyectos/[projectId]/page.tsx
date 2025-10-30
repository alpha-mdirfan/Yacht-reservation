
'use server';

import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { Hero } from '@/components/sections/hero';
import { ProjectDetails } from '@/components/sections/project-details';
import { Faq } from '@/components/sections/faq';
import { Cta } from '@/components/sections/cta';
import { Location } from '@/components/sections/location';
import { FloatingWhatsappButton } from '@/components/floating-whatsapp-button';
import { getProjectBySlug, getProjectBySlug_AdminPreview } from '@/lib/data-service';
import { notFound } from 'next/navigation';
import type { Metadata, ResolvingMetadata } from 'next';

type Props = {
  params: { projectId: string };
  searchParams: { [key: string]: string | string[] | undefined };
};

export async function generateMetadata(
  { params, searchParams }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  try {
    const slug = params.projectId;
    const isPreview = searchParams?.preview === 'true';

    const project = isPreview
      ? await getProjectBySlug_AdminPreview(slug)
      : await getProjectBySlug(slug);
   
    if (!project) {
      return {
        title: 'Proyecto no encontrado',
      }
    }
    const projectData = project.data;
    const heroImage = projectData.images[0]?.imageUrl || '';
   
    return {
      title: `${isPreview ? '[PREVISUALIZACIÓN] ' : ''}Invierte en ${projectData.title}`,
      description: projectData.shortDescription,
      openGraph: {
          images: [heroImage],
      },
      robots: {
        index: !isPreview,
        follow: !isPreview,
      }
    }
  } catch (error) {
    console.error('Error generating metadata:', error);
    return {
      title: 'Error al cargar el proyecto',
    }
  }
}


export default async function ProjectPage({ params, searchParams }: Props) {
  const slug = params.projectId;
  const isPreview = searchParams?.preview === 'true';

  const projectContainer = isPreview 
    ? await getProjectBySlug_AdminPreview(slug)
    : await getProjectBySlug(slug);

  if (!projectContainer) {
    notFound();
  }

  const projectData = projectContainer.data;
  const heroImage = projectData.images && projectData.images.length > 0 ? projectData.images[0] : null;

  const financialProductSchema = {
    "@context": "https://schema.org",
    "@type": "FinancialProduct",
    "name": projectData.title,
    "description": projectData.shortDescription,
    "brand": {
      "@type": "Organization",
      "name": "Know Investment Group"
    },
    "interestRate": projectData.estimatedYield,
    "feesAndCommissionsSpecification": `El Fee de Corretaje es del ${projectData.brokerageFeePercentage}% sobre el monto de la inversión.`,
    "offers": {
      "@type": "Offer",
      "price": projectData.minimumInvestment,
      "priceCurrency": "COP"
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
       <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(financialProductSchema) }}
        />
      <Header />
      <main className="flex-1">
        {heroImage && (
            <Hero 
                projectSlug={slug}
                title={projectData.title}
                subtitle={heroImage.description}
                imageUrl={heroImage.imageUrl}
                imageHint={heroImage.imageHint}
            />
        )}
        <ProjectDetails project={projectData} projectSlug={slug} />
        {projectData.faqs && projectData.faqs.length > 0 && <Faq faqs={projectData.faqs} />}
        {projectData.googleMapsUrl && <Location googleMapsUrl={projectData.googleMapsUrl} />}
        {projectData.cta && projectData.cta.title && (
            <Cta 
                projectSlug={slug}
                title={projectData.cta.title}
                subtitle={projectData.cta.subtitle}
            />
        )}
      </main>
      <Footer />
      {projectData.whatsappNumber && <FloatingWhatsappButton phoneNumber={projectData.whatsappNumber} projectTitle={projectData.title} />}
    </div>
  );
}
