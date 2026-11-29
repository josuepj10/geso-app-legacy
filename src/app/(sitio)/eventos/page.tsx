import type { Metadata } from "next"
import { toPlainText } from "next-sanity"
import { Reveal } from "@/components/reveal"
import CardPublicaciones from "@/components/publicaciones/cardPublicaciones"
import { TextoEnriquecido } from "@/components/texto-enriquecido"
import { hoyEnCostaRica, rangoDeFechas } from "@/lib/fechas"
import { SITE_URL } from "@/lib/site"
import { sanityFetch } from "@/sanity/lib/client"
import { EVENTOS, encuadre, type TarjetaEvento } from "@/sanity/lib/queries"
import { MODALIDADES, etiqueta } from "@/sanity/opciones"

const DESCRIPCION =
  "Talleres, foros y conversatorios de la Fundación GESO: fechas, lugares y cómo participar en los próximos eventos."

const obtenerEventos = () => sanityFetch<TarjetaEvento[]>({ query: EVENTOS, tags: ["evento"] })

export async function generateMetadata(): Promise<Metadata> {
  const eventos = await obtenerEventos()
  return {
    title: "Eventos",
    description: DESCRIPCION,
    alternates: { canonical: "/eventos" },
    // Sin eventos publicados la página no se indexa; tampoco sale en el menú ni en el sitemap.
    ...(eventos.length === 0 && { robots: { index: false, follow: true } }),
  }
}

// "Presencial · Auditorio…" (en la modalidad híbrida solo se muestra el lugar indicado)
const dondeSeRealiza = (e: TarjetaEvento) =>
  [etiqueta(MODALIDADES, e.modalidad)?.replace(/ \(.*\)$/, ""), e.lugar].filter(Boolean).join(" · ")

function ListaEventos({ id, titulo, eventos }: { id: string; titulo: string; eventos: TarjetaEvento[] }) {
  if (eventos.length === 0) return null
  return (
    <section aria-labelledby={id} className="mt-12">
      <h2 id={id} className="text-center text-[28px] md:text-[36px] text-geso-purple font-bold mb-2">
        {titulo}
      </h2>
      <div className="grid grid-cols-1 items-center justify-center max-w-fit mx-auto xl:grid-cols-2 gap-8 my-8">
        {eventos.map((e) => (
          <CardPublicaciones
            key={e._id}
            headingLevel="h3"
            title={e.titulo}
            text={
              <>
                <p className="font-semibold text-geso-purple">
                  <time dateTime={e.fechaInicio}>{rangoDeFechas(e.fechaInicio, e.fechaFin)}</time>
                  {e.horario && <>, {e.horario}</>}
                  {dondeSeRealiza(e) && (
                    <>
                      <br />
                      {dondeSeRealiza(e)}
                    </>
                  )}
                </p>
                {e.descripcion && <TextoEnriquecido value={e.descripcion} />}
              </>
            }
            image={e.imagen?.url}
            imagePosition={encuadre(e.imagen ?? undefined)}
            button={e.textoBoton}
            href={e.href}
          />
        ))}
      </div>
    </section>
  )
}

// Datos estructurados de los próximos eventos (Google puede mostrarlos en sus resultados).
const MODO = {
  presencial: "https://schema.org/OfflineEventAttendanceMode",
  virtual: "https://schema.org/OnlineEventAttendanceMode",
  hibrida: "https://schema.org/MixedEventAttendanceMode",
}

function datosEstructurados(eventos: TarjetaEvento[]) {
  const url = `${SITE_URL}/eventos`
  return {
    "@context": "https://schema.org",
    "@graph": eventos.map((e) => {
      const presencial = { "@type": "Place", name: e.lugar, address: e.lugar }
      const virtual = { "@type": "VirtualLocation", url: e.href?.startsWith("http") ? e.href : url }
      return {
        "@type": "Event",
        name: e.titulo,
        startDate: e.fechaInicio,
        endDate: e.fechaFin ?? e.fechaInicio,
        eventStatus: "https://schema.org/EventScheduled",
        eventAttendanceMode: MODO[e.modalidad ?? "presencial"],
        location:
          e.modalidad === "virtual" ? virtual : e.modalidad === "hibrida" && e.lugar ? [presencial, virtual] : presencial,
        description: e.descripcion ? toPlainText(e.descripcion) : undefined,
        image: e.imagen?.url ? [e.imagen.url] : undefined,
        organizer: { "@type": "NGO", name: "Fundación Género y Sociedad (GESO)", url: SITE_URL },
        url,
      }
    }),
  }
}

export default async function EventosPage() {
  const eventos = await obtenerEventos()
  // Un evento es "próximo" hasta que termina su último día (hora de Costa Rica).
  const hoy = hoyEnCostaRica()
  const proximos = eventos.filter((e) => (e.fechaFin ?? e.fechaInicio) >= hoy)
  const anteriores = eventos.filter((e) => (e.fechaFin ?? e.fechaInicio) < hoy).reverse()

  return (
    <section>
      <div className="leading-relaxed text-geso-ink text-center text-lg my-3 mx-auto max-w-[1050px]">
        <h1 className="flex justify-center pb-2 text-[32px] md:text-[44px] text-geso-purple font-bold">Eventos</h1>

        <Reveal>
          <p className="text-geso-ink leading-relaxed text-lg">
            Talleres, foros, conversatorios y encuentros en los que la Fundación Género y Sociedad (GESO) comparte su
            trabajo con comunidades, instituciones y organizaciones.
          </p>
        </Reveal>
      </div>

      {eventos.length === 0 && (
        <p className="text-center text-lg text-geso-ink my-16">Pronto publicaremos aquí los próximos eventos de GESO.</p>
      )}

      <ListaEventos id="proximos-eventos" titulo="Próximos eventos" eventos={proximos} />
      <ListaEventos id="eventos-anteriores" titulo="Eventos anteriores" eventos={anteriores} />

      {proximos.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(datosEstructurados(proximos)).replace(/</g, "\u003c"),
          }}
        />
      )}
    </section>
  )
}
