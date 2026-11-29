// Listas de opciones que comparten el panel (esquemas) y el sitio (etiquetas que se muestran).
// Están aparte para que las páginas no importen el paquete "sanity".

export const MODALIDADES = [
  { title: "Presencial", value: "presencial" },
  { title: "Virtual", value: "virtual" },
  { title: "Híbrida (presencial y virtual)", value: "hibrida" },
]

export const TIPOS_DE_APARICION = [
  { title: "Artículo", value: "articulo" },
  { title: "Entrevista", value: "entrevista" },
  { title: "Reportaje", value: "reportaje" },
  { title: "Columna de opinión", value: "opinion" },
  { title: "Podcast", value: "podcast" },
  { title: "Video", value: "video" },
]

/** Etiqueta visible de un valor de lista ("opinion" → "Columna de opinión"). */
export const etiqueta = (lista: { title: string; value: string }[], valor?: string) =>
  lista.find((o) => o.value === valor)?.title
