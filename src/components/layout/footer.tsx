
import Link from "next/link";

export function Footer() {
  return (
    <footer className="py-6 md:px-8 md:py-0 border-t">
      <div className="container flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row">
        <p className="text-balance text-center text-sm leading-loose text-muted-foreground md:text-left">
          © {new Date().getFullYear()} Know Investment Group. Todos los derechos reservados.
        </p>
        <nav className="flex gap-4 sm:gap-6">
            <Link href="/nosotros" className="text-sm hover:underline underline-offset-4 text-muted-foreground">
                Quiénes Somos
            </Link>
            <Link href="/faq" className="text-sm hover:underline underline-offset-4 text-muted-foreground">
                Preguntas Frecuentes
            </Link>
             <Link href="/desarrolladores" className="text-sm hover:underline underline-offset-4 text-muted-foreground">
                ¿Quieres trabajar con nosotros?
            </Link>
        </nav>
      </div>
    </footer>
  );
}
