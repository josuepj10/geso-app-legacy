import type { Metadata } from "next"
import { Reveal } from "@/components/reveal"
import CardPublicaciones from "@/components/publicaciones/cardPublicaciones";
import { TextoEnriquecido } from "@/components/texto-enriquecido"
import { sanityFetch } from "@/sanity/lib/client"
import { PUBLICACIONES, tituloConPeriodo, type TarjetaPublicacion } from "@/sanity/lib/queries"

export const metadata: Metadata = {
  title: "Publicaciones y recursos",
  description:
    "Manuales, investigaciones y documentos de GESO sobre equidad de género, migración, violencia, ciudadanía y comercio internacional.",
  alternates: { canonical: "/publicaciones-y-recursos" },
}

export default async function RecursosPage() {
  // Publicaciones, en el orden definido en el panel de Sanity.
  const publicaciones = await sanityFetch<TarjetaPublicacion[]>({ query: PUBLICACIONES, tags: ["publicacion"] })

  return (
    <section>
        <div className="leading-relaxed text-geso-ink text-center text-lg my-3 mx-auto max-w-[1050px]">

          <h1 className=" flex justify-center pb-2 text-[32px] md:text-[44px] text-geso-purple font-bold ">
            Publicaciones y recursos
          </h1>

          <Reveal>
            <p className="text-geso-ink leading-relaxed text-lg">
              En la Fundación Género y Sociedad (GESO) ponemos a disposición de la ciudadanía material que refleja nuestro trabajo en investigación,
              formación y comunicación. Son herramientas diseñadas para fortalecer la equidad de género, la participación ciudadana y los derechos
              humanos en distintos ámbitos sociales y culturales. <br/><br/>
              Cada publicación es fruto de la experiencia en proyectos desarrollados junto a comunidades, periodistas, instituciones y organismos
              internacionales.
            </p>
          </Reveal>
        </div>

      <div className="grid grid-cols-1 items-center justify-center max-w-fit mx-auto
                      xl:grid-cols-2 gap-8 my-8 ">
        {publicaciones.map((p) => (
          <CardPublicaciones
            key={p._id}
            title={tituloConPeriodo(p.titulo, p.periodo)}
            text={<TextoEnriquecido value={p.descripcion} />}
            image={p.imagen}
            button={p.textoBoton}
            href={p.href}
          />
        ))}
      </div>
    </section>
  );
}
