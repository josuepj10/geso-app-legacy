import { sanityFetch } from "./client"
import { SECCIONES, type Secciones } from "./queries"

/** Qué secciones opcionales (Eventos, GESO en medios) tienen contenido publicado. */
export const obtenerSecciones = async (): Promise<Secciones> =>
  (await sanityFetch<Secciones | null>({ query: SECCIONES, tags: ["evento", "aparicion"] })) ?? {
    eventos: false,
    medios: false,
  }
