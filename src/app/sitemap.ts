import type { MetadataRoute } from "next"
import { SITE_URL } from "@/lib/site"
import { sanityFetch } from "@/sanity/lib/client"
import { AREAS_SLUGS } from "@/sanity/lib/queries"

// Páginas fijas con contenido. Las provisionales (eventos, impacto,
// geso-en-medios, terminos) quedan fuera hasta que tengan contenido.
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
  const areas = await sanityFetch<{ slug: string }[]>({ query: AREAS_SLUGS, tags: ["area"] })
  const rutas = [...rutasFijas, ...areas.map((a) => `/proyectos/${a.slug}`)]
  const lastModified = new Date()
  return rutas.map((ruta) => ({ url: `${SITE_URL}${ruta}`, lastModified }))
}
