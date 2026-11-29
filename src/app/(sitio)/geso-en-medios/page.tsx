import type { Metadata } from "next"
import { Reveal } from "@/components/reveal"
import CardPublicaciones from "@/components/publicaciones/cardPublicaciones"
import { fechaLarga } from "@/lib/fechas"
import { sanityFetch } from "@/sanity/lib/client"
import { APARICIONES, encuadre, type TarjetaAparicion } from "@/sanity/lib/queries"
import { TIPOS_DE_APARICION, etiqueta } from "@/sanity/opciones"

const obtenerApariciones = () => sanityFetch<TarjetaAparicion[]>({ query: APARICIONES, tags: ["aparicion"] })

export async function generateMetadata(): Promise<Metadata> {
  const apariciones = await obtenerApariciones()
  return {
    title: "GESO en medios",
    description:
      "Artículos, entrevistas, reportajes y podcasts en los que participa la Fundación GESO o que hablan de su trabajo.",
    alternates: { canonical: "/geso-en-medios" },
    // Sin contenido publicado la página no se indexa; tampoco sale en el menú ni en el sitemap.
    ...(apariciones.length === 0 && { robots: { index: false, follow: true } }),
  }
}

export default async function GesoEnMediosPage() {
  // Lo más reciente primero.
  const apariciones = await obtenerApariciones()

  return (
    <section>
      <div className="leading-relaxed text-geso-ink text-center text-lg my-3 mx-auto max-w-[1050px]">
        <h1 className="flex justify-center pb-2 text-[32px] md:text-[44px] text-geso-purple font-bold">
          GESO en medios
        </h1>

        <Reveal>
          <p className="text-geso-ink leading-relaxed text-lg">
            Artículos, entrevistas, reportajes y podcasts en los que participa la Fundación Género y Sociedad (GESO) o
            que hablan de su trabajo.
          </p>
        </Reveal>
      </div>

      {apariciones.length === 0 ? (
        <p className="text-center text-lg text-geso-ink my-16">Pronto publicaremos aquí las apariciones de GESO en medios.</p>
      ) : (
        <div className="grid grid-cols-1 items-center justify-center max-w-fit mx-auto xl:grid-cols-2 gap-8 my-8">
          {apariciones.map((a) => (
            <CardPublicaciones
              key={a._id}
              title={a.titulo}
              text={
                <>
                  <p className="font-semibold text-geso-purple">
                    {[a.medio, etiqueta(TIPOS_DE_APARICION, a.tipo)].filter(Boolean).join(" · ")}
                    <br />
                    <time dateTime={a.fecha}>{fechaLarga(a.fecha)}</time>
                  </p>
                  {a.resumen && <p>{a.resumen}</p>}
                </>
              }
              image={a.imagen?.url}
              imagePosition={encuadre(a.imagen ?? undefined)}
              button={a.textoBoton}
              href={a.href}
            />
          ))}
        </div>
      )}
    </section>
  )
}
