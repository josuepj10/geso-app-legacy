import Image from "next/image";
import type { Alianza } from "@/sanity/lib/queries";

// Cada logo ocupa 160 px (96 px de logo + 64 px de margen).
const ANCHO_LOGO = 160;
// Cada copia debe cubrir al menos una pantalla ancha (1920 px).
const ANCHO_MINIMO = 1920;
// Velocidad de la cinta: 32 px por segundo (con 4 logos, una vuelta dura 60 s).
const PIXELES_POR_SEGUNDO = 32;

function Copia({ logos, repeticiones, oculta }: { logos: Alianza[]; repeticiones: number; oculta?: boolean }) {
  const copia = Array.from({ length: repeticiones }, () => logos).flat();
  return (
    <div className="flex shrink-0" aria-hidden={oculta || undefined}>
      {copia.map((logo, i) => (
        <div key={i} className="relative w-24 h-24 flex-shrink-0 mr-16">
          <Image
            src={logo.logo}
            // Solo la primera vuelta de la primera copia se anuncia a lectores de pantalla.
            alt={!oculta && i < logos.length ? logo.nombre : ""}
            fill
            sizes="96px"
            className="object-contain"
          />
        </div>
      ))}
    </div>
  );
}

// Cinta de logos de "Alianzas (logos)" en el panel de Sanity.
export default function IconMarquee({ logos }: { logos: Alianza[] }) {
  if (logos.length === 0) return null;

  // Los logos se repiten hasta cubrir la pantalla. La animación desplaza -50%,
  // es decir, exactamente una copia, así que la segunda copia empalma sin saltos.
  const repeticiones = Math.max(1, Math.ceil(ANCHO_MINIMO / (logos.length * ANCHO_LOGO)));
  const duracion = (logos.length * repeticiones * ANCHO_LOGO) / PIXELES_POR_SEGUNDO;

  return (
    <div className="relative overflow-hidden w-full py-6">
      {/* Cinta animada */}
      <div className="animate-marquee" style={{ animationDuration: `${duracion}s` }}>
        <Copia logos={logos} repeticiones={repeticiones} />
        <Copia logos={logos} repeticiones={repeticiones} oculta />
      </div>
    </div>
  );
}
