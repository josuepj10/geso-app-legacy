import type { Metadata } from "next"
import { Reveal } from "@/components/reveal"
import Slider from "@/components/landing/slider"
import ImageButton from "@/components/landing/imageButton"
import CardInicio from "@/components/landing/cardInicio"
import { sanityFetch } from "@/sanity/lib/client"
import { NOTICIAS, tituloConPeriodo, type Noticia } from "@/sanity/lib/queries"

export const metadata: Metadata = {
  alternates: { canonical: "/" },
}

export default async function Home() {
  // Proyectos marcados "Mostrar en el inicio" en el panel de Sanity.
  const noticias = await sanityFetch<Noticia[]>({ query: NOTICIAS, tags: ["proyecto", "area"] })

  return (
    <>
      <Slider />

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

      <div>
        <ImageButton
          imageSrc="/images/inicio/imagen-colabora.webp"
          title="Colabora con la Fundación GESO y ayúdanos a promover la equidad social."
          description="Cada aporte que usted realiza se transforma en oportunidades reales para quienes más lo necesitan. Sus donaciones permiten financiar programas de educación, inclusión y desarrollo comunitario que buscan reducir las brechas sociales en nuestro país."
          buttonText="Dona aquí"
          buttonHref="/apoyanos"
        />
      </div>

    </>
  )
}
