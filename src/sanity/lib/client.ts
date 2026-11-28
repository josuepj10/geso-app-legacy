import { createClient, type QueryParams } from "next-sanity"
import { apiVersion, dataset, projectId } from "../env"

// useCdn: false para leer siempre la versión más reciente publicada (recomendación de Sanity
// cuando las páginas se regeneran por tiempo o por webhook).
export const client = createClient({ projectId, dataset, apiVersion, useCdn: false })

/**
 * Cada cuánto, como máximo, una página vuelve a consultar Sanity (en segundos).
 * Es el respaldo cuando el webhook no está configurado: lo publicado en el panel
 * aparece en el sitio en unos 5 minutos, en la siguiente visita a la página.
 */
const REVALIDAR_CADA = 300

/**
 * Consulta a Sanity con caché de Next.js.
 * - Por tiempo: la página se regenera cada REVALIDAR_CADA segundos si alguien la visita.
 * - Por etiquetas (tags): si el webhook de Sanity está configurado (ver README), la página
 *   se regenera en segundos al publicar un documento de ese tipo.
 * Funcionan juntas: lo que ocurra primero.
 */
export async function sanityFetch<T>({
  query,
  params = {},
  tags = [],
}: {
  query: string
  params?: QueryParams
  tags?: string[]
}): Promise<T> {
  return client.fetch<T>(query, params, {
    next: { revalidate: REVALIDAR_CADA, tags },
  })
}
