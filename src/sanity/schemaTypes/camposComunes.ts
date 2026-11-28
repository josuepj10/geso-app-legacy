import { defineField } from "sanity"

// Campos que comparten Proyecto y Publicación: el botón con enlace o PDF.

export const campoPeriodo = defineField({
  name: "periodo",
  title: "Año o periodo",
  type: "string",
  description: "Se muestra entre paréntesis después del título. Ejemplos: 2024, 2018-2019, jun-ago 2017.",
})

export const camposBoton = [
  defineField({
    name: "textoBoton",
    title: "Texto del botón",
    type: "string",
    description: "Ejemplos: Ver publicación, Descargar manual. El botón solo aparece si también hay un enlace o un PDF.",
    fieldset: "boton",
  }),
  defineField({
    name: "documento",
    title: "Documento PDF",
    type: "file",
    description: "Si subes un PDF, el botón lo abre. Tiene prioridad sobre el enlace.",
    options: { accept: "application/pdf" },
    fieldset: "boton",
  }),
  defineField({
    name: "enlace",
    title: "Enlace externo",
    type: "url",
    description: "Página web a la que lleva el botón si no hay PDF.",
    validation: (rule) => rule.uri({ scheme: ["http", "https", "mailto"] }),
    fieldset: "boton",
  }),
]

export const fieldsetBoton = {
  name: "boton",
  title: "Botón",
  options: { collapsible: true, collapsed: false },
}

// Aviso (no bloquea la publicación) cuando hay texto de botón pero falta adónde lleva.
export function avisoBotonSinDestino(doc: { textoBoton?: string; enlace?: string; documento?: unknown } | undefined) {
  if (doc?.textoBoton && !doc.enlace && !doc.documento) {
    return "El botón no se mostrará hasta que agregues un enlace o un PDF."
  }
  return true
}
