import type { Metadata } from "next"
import Card from "@/components/proyectos/cards";
import { sanityFetch } from "@/sanity/lib/client"
import { AREAS, type TarjetaArea } from "@/sanity/lib/queries"

export const metadata: Metadata = {
  title: "Proyectos",
  description:
    "Proyectos de GESO en democracia de género, violencia de género, migración y derechos humanos, medios de comunicación y comercio internacional.",
  alternates: { canonical: "/proyectos" },
}

export default async function Proyectos() {
  // Áreas de proyectos, en el orden definido en el panel de Sanity.
  const areas = await sanityFetch<TarjetaArea[]>({ query: AREAS, tags: ["area"] })

  return (
    <div>
      <h1 className="flex justify-center text-geso-ink md:text-3xl text-2xl font-bold my-6">
        <span>Proyectos</span>
        <span className="text-geso-purple">&nbsp;GESO</span>
      </h1>

      <div className="flex flex-wrap justify-center gap-8 my-10 max-w-[1200px] mx-auto px-8">
        {areas.map((area) => (
          <Card
            key={area.slug}
            title={area.titulo}
            image={area.imagen}
            href={`/proyectos/${area.slug}`}
          />
        ))}
      </div>
    </div>
  );
}
