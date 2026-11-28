import { defineField, defineType } from "sanity"
import { avisoBotonSinDestino, campoPeriodo, camposBoton, fieldsetBoton } from "./camposComunes"

export const proyecto = defineType({
  name: "proyecto",
  title: "Proyecto",
  type: "document",
  fieldsets: [
    fieldsetBoton,
    { name: "inicio", title: "Noticias del inicio", options: { collapsible: true, collapsed: false } },
  ],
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
      name: "area",
      title: "Área",
      type: "reference",
      to: [{ type: "area" }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "descripcion",
      title: "Descripción",
      type: "textoEnriquecido",
    }),
    defineField({
      name: "imagen",
      title: "Imagen",
      type: "image",
      description: "Foto que acompaña al proyecto. Formato horizontal o cuadrado; se recorta automáticamente.",
      options: { hotspot: true },
      validation: (rule) => rule.required(),
    }),
    ...camposBoton,
    defineField({
      name: "destacado",
      title: "Mostrar en el inicio",
      type: "boolean",
      description: "Aparece en \"Noticias más recientes\". Se muestran hasta 4 proyectos.",
      initialValue: false,
      fieldset: "inicio",
    }),
    defineField({
      name: "resumen",
      title: "Resumen para el inicio",
      type: "text",
      rows: 3,
      description: "Texto corto de la tarjeta del inicio (máximo 300 caracteres).",
      hidden: ({ document }) => !document?.destacado,
      validation: (rule) =>
        rule.max(300).custom((valor, { document }) =>
          document?.destacado && !valor ? "Escribe un resumen para mostrarlo en el inicio." : true
        ),
      fieldset: "inicio",
    }),
    defineField({
      name: "ordenInicio",
      title: "Posición en el inicio",
      type: "number",
      description: "1 = primera tarjeta.",
      hidden: ({ document }) => !document?.destacado,
      validation: (rule) => rule.integer().min(1),
      fieldset: "inicio",
    }),
    defineField({
      name: "orden",
      title: "Orden dentro del área",
      type: "number",
      description: "1 = primer proyecto de la página del área.",
      validation: (rule) => rule.required().integer().min(1),
    }),
  ],
  validation: (rule) => rule.custom((doc) => avisoBotonSinDestino(doc as never)).warning(),
  orderings: [{ title: "Orden", name: "orden", by: [{ field: "orden", direction: "asc" }] }],
  preview: {
    select: { title: "titulo", periodo: "periodo", area: "area.titulo", media: "imagen" },
    prepare: ({ title, periodo, area, media }) => ({
      title: periodo ? `${title} (${periodo})` : title,
      subtitle: area,
      media,
    }),
  },
})
