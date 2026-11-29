import { sanityFetch } from "./client"
import { CONFIGURACION, type Configuracion } from "./queries"

// Datos de contacto, redes y enlaces de Apóyanos. Lo usan el footer, los datos
// estructurados y Apóyanos; Next.js reutiliza la misma consulta en una página.
export const obtenerConfiguracion = async (): Promise<Configuracion> =>
  (await sanityFetch<Configuracion | null>({ query: CONFIGURACION, tags: ["configuracion"] })) ?? {}

/** "(506) 2271-2383" -> "+50622712383", para enlaces tel: y datos estructurados. */
export const telefonoInternacional = (telefono?: string) => {
  const digitos = (telefono ?? "").replace(/\D/g, "")
  return digitos ? `+${digitos}` : undefined
}
