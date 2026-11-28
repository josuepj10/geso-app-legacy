import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Reveal } from "@/components/reveal"
import ProjectList from "@/components/proyectos/ProjectList"
import VideoYoutube from "@/components/proyectos/VideoYoutube"
import { TextoEnriquecido } from "@/components/texto-enriquecido"
import { sanityFetch } from "@/sanity/lib/client"
import { AREA, AREAS_SLUGS, tituloConPeriodo, type Area } from "@/sanity/lib/queries"

type Props = { params: Promise<{ slug: string }> }

const obtenerArea = (slug: string) =>
  sanityFetch<Area | null>({ query: AREA, params: { slug }, tags: ["area", "proyecto"] })

// Las páginas de las áreas existentes se generan al compilar; un área nueva
// creada en el panel se genera en su primera visita.
export async function generateStaticParams() {
  return sanityFetch<{ slug: string }[]>({ query: AREAS_SLUGS, tags: ["area"] })
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const area = await obtenerArea(slug)
  if (!area) return {}
  return {
    title: area.titulo,
    description: area.descripcionSeo,
    alternates: { canonical: `/proyectos/${slug}` },
  }
}

export default async function AreaPage({ params }: Props) {
  const { slug } = await params
  const area = await obtenerArea(slug)
  if (!area) notFound()

  // Área sin proyectos (por ejemplo, Género y comercio internacional):
  // título, introducción y video.
  if (area.proyectos.length === 0) {
    return (
      <div className="md:mb-20 lg:mb-17 mb-10 ">
        <div className="leading-relaxed text-geso-ink text-lg my-6">
          <div className="flex justify-center pb-5 ">
            <h1 className=" flex justify-center text-center text-[32px] md:text-[44px] text-geso-purple font-bold ">
              {area.titulo}
            </h1>
          </div>

          {area.introduccion && (
            <Reveal>
              <p className="text-geso-ink leading-relaxed text-lg lg:text-center">{area.introduccion}</p>
            </Reveal>
          )}
        </div>

        {area.video?.titulo && (
          <div className="flex justify-center pt-8 pb-4  ">
            <h2 className="text-center xl:text-left text-xl font-bold text-geso-ink ">{area.video.titulo}</h2>
          </div>
        )}

        <VideoYoutube url={area.video?.url} titulo={area.video?.titulo} />
      </div>
    )
  }

  // Área con proyectos: título, introducción y video opcionales, y la lista de tarjetas.
  return (
    <div className="flex flex-col items-center gap-8 mb-8">
      <h1 className=" flex justify-center text-center pb-2 text-[32px] md:text-[44px] text-geso-purple font-bold ">
        {area.titulo}
      </h1>

      {area.introduccion && (
        <p className="text-geso-ink leading-relaxed text-lg text-center max-w-[1050px]">{area.introduccion}</p>
      )}

      <VideoYoutube url={area.video?.url} titulo={area.video?.titulo} />

      <ProjectList
        cards={area.proyectos.map((p) => ({
          title: tituloConPeriodo(p.titulo, p.periodo),
          text: <TextoEnriquecido value={p.descripcion} />,
          image: p.imagen,
          button: p.textoBoton,
          href: p.href,
        }))}
      />
    </div>
  )
}
