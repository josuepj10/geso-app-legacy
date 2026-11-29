import type { MetadataRoute } from "next"
import { SITE_URL } from "@/lib/site"
import { sanityFetch } from "@/sanity/lib/client"
import { AREAS_SLUGS } from "@/sanity/lib/queries"
import { obtenerSecciones } from "@/sanity/lib/secciones"

// Páginas fijas con contenido. Las provisionales (impacto, terminos) quedan fuera;
// Eventos y GESO en medios entran solas cuando tienen contenido en el panel.
const rutasFijas = [
  "",
  "/nosotros/sobre-geso",
  "/nosotros/competencias-y-capacidades",
  "/nosotros/principios",
  "/nosotros/alianzas",
  "/proyectos",
  "/publicaciones-y-recursos",
  "/apoyanos",
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Las páginas de áreas salen de Sanity, así un área nueva entra sola al sitemap.
  const [areas, secciones] = await Promise.all([
    sanityFetch<{ slug: string }[]>({ query: AREAS_SLUGS, tags: ["area"] }),
    obtenerSecciones(),
  ])
  const rutas = [
    ...rutasFijas,
    ...areas.map((a) => `/proyectos/${a.slug}`),
    ...(secciones.eventos ? ["/eventos"] : []),
    ...(secciones.medios ? ["/geso-en-medios"] : []),
  ]
  const lastModified = new Date()
  return rutas.map((ruta) => ({ url: `${SITE_URL}${ruta}`, lastModified }))
}
