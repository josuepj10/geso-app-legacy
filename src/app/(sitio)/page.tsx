import type { Metadata } from "next"
import { Reveal } from "@/components/reveal"
import Slider from "@/components/landing/slider"
import ImageButton from "@/components/landing/imageButton"
import CardInicio from "@/components/landing/cardInicio"
import { sanityFetch } from "@/sanity/lib/client"
import { INICIO, NOTICIAS, encuadre, tituloConPeriodo, type Inicio, type Noticia } from "@/sanity/lib/queries"

export const metadata: Metadata = {
  alternates: { canonical: "/" },
}

export default async function Home() {
  const [inicio, noticias] = await Promise.all([
    // Carrusel y bloque "Colabora": documento "Inicio" del panel de Sanity.
    sanityFetch<Inicio | null>({ query: INICIO, tags: ["inicio"] }),
    // Proyectos marcados "Mostrar en el inicio" en el panel de Sanity.
    sanityFetch<Noticia[]>({ query: NOTICIAS, tags: ["proyecto", "area"] }),
  ])
  const diapositivas = inicio?.diapositivas?.filter((d) => d.imagen?.url && d.titulo) ?? []
  const colabora = inicio?.colabora

  return (
    <>
      {diapositivas.length > 0 ? (
        <Slider diapositivas={diapositivas} />
      ) : (
        // Sin diapositivas, el título principal se mantiene para lectores de pantalla y buscadores.
        <h1 className="sr-only">Fundación Género y Sociedad</h1>
      )}

      {noticias.length > 0 && (
        <>
          <h2 className="mx-auto w-full p-6 text-center lg:mt-10 mt-6 md:text-[40px] text-2xl font-bold text-geso-purple ">
            Noticias más recientes
          </h2>

          <article className="my-2 lg:my-8 gap-8 max-w-[1362px] mx-auto
                          lg:grid-cols-2
                          grid grid-cols-1
                            ">
            {noticias.map((noticia) => (
              <Reveal key={noticia._id}>
                <CardInicio
                  titulo={tituloConPeriodo(noticia.titulo, noticia.periodo)}
                  descripcion={noticia.resumen ?? ""}
                  enlace={`/proyectos/${noticia.area}`}
                  textoB="Leer más"
                />
              </Reveal>
            ))}
          </article>
        </>
      )}

      {colabora?.imagen?.url && colabora.titulo && (
        <div>
          <ImageButton
            imageSrc={colabora.imagen.url}
            imagePosition={encuadre(colabora.imagen)}
            title={colabora.titulo}
            description={colabora.descripcion ?? ""}
            buttonText={colabora.textoBoton}
            buttonHref={colabora.enlace}
          />
        </div>
      )}

    </>
  )
}
