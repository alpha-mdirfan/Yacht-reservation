
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { DeveloperSection } from "@/components/sections/developer-section";
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Para Desarrolladores Inmobiliarios',
  description: 'Asóciate con KIG para obtener financiación, marketing y acceso a una red de inversionistas calificados para tu proyecto inmobiliario.',
};

export default function ForDevelopersPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1">
        <DeveloperSection />
      </main>
      <Footer />
    </div>
  );
}
