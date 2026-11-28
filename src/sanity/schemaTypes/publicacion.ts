import { defineField, defineType } from "sanity"
import { avisoBotonSinDestino, campoPeriodo, camposBoton, fieldsetBoton } from "./camposComunes"

export const publicacion = defineType({
  name: "publicacion",
  title: "Publicación",
  type: "document",
  fieldsets: [fieldsetBoton],
  fields: [
    defineField({
      name: "titulo",
      title: "Título",
      type: "string",
      description: "Sin el año: el año va en el campo siguiente.",
      validation: (rule) => rule.required(),
    }),
    campoPeriodo,
    defineField({
      name: "descripcion",
      title: "Descripción",
      type: "textoEnriquecido",
    }),
    defineField({
      name: "portada",
      title: "Portada",
      type: "image",
      description: "Imagen de la publicación. Formato horizontal; se recorta automáticamente.",
      options: { hotspot: true },
      validation: (rule) => rule.required(),
    }),
    ...camposBoton,
    defineField({
      name: "orden",
      title: "Orden",
      type: "number",
      description: "Posición en la página Publicaciones (1 = primera).",
      validation: (rule) => rule.required().integer().min(1),
    }),
  ],
  validation: (rule) => rule.custom((doc) => avisoBotonSinDestino(doc as never)).warning(),
  orderings: [{ title: "Orden", name: "orden", by: [{ field: "orden", direction: "asc" }] }],
  preview: {
    select: { title: "titulo", periodo: "periodo", media: "portada" },
    prepare: ({ title, periodo, media }) => ({ title, subtitle: periodo, media }),
  },
})
