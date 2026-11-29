import { defineField, defineType } from "sanity"
import { MODALIDADES } from "../opciones"
import { avisoBotonSinDestino, camposBoton, fieldsetBoton } from "./camposComunes"

// Evento de la página Eventos. Se clasifica solo en "Próximos" o "Anteriores" según su fecha.
export const evento = defineType({
  name: "evento",
  title: "Evento",
  type: "document",
  fieldsets: [fieldsetBoton],
  fields: [
    defineField({
      name: "titulo",
      title: "Título",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "fechaInicio",
      title: "Fecha",
      type: "date",
      description: "Día del evento, o el primer día si dura varios.",
      options: { dateFormat: "DD/MM/YYYY" },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "fechaFin",
      title: "Último día",
      type: "date",
      description: "Solo si el evento dura más de un día.",
      options: { dateFormat: "DD/MM/YYYY" },
      validation: (rule) =>
        rule.custom((fin, { document }) => {
          const inicio = document?.fechaInicio as string | undefined
          return !fin || !inicio || fin >= inicio ? true : "El último día no puede ser antes de la fecha de inicio."
        }),
    }),
    defineField({
      name: "horario",
      title: "Horario",
      type: "string",
      description: "Opcional. Ejemplo: 9:00 a. m. a 12:00 m.",
    }),
    defineField({
      name: "modalidad",
      title: "Modalidad",
      type: "string",
      options: { list: MODALIDADES, layout: "radio", direction: "horizontal" },
      initialValue: "presencial",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "lugar",
      title: "Lugar",
      type: "string",
      description:
        "Dónde se realiza. Ejemplo: Auditorio de la Facultad de Derecho, UCR, San José. Si es virtual, la plataforma (Zoom, Facebook Live).",
      validation: (rule) =>
        rule.custom((lugar, { document }) =>
          lugar || document?.modalidad === "virtual" ? true : "Indica el lugar del evento presencial o híbrido."
        ),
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
      description: "Opcional. Afiche o foto, en formato horizontal; se recorta automáticamente.",
      options: { hotspot: true },
    }),
    ...camposBoton,
  ],
  validation: (rule) => rule.custom((doc) => avisoBotonSinDestino(doc as never)).warning(),
  orderings: [{ title: "Fecha (más reciente primero)", name: "fecha", by: [{ field: "fechaInicio", direction: "desc" }] }],
  preview: {
    select: { title: "titulo", fecha: "fechaInicio", lugar: "lugar", media: "imagen" },
    prepare: ({ title, fecha, lugar, media }) => ({
      title,
      subtitle: [fecha?.split("-").reverse().join("/"), lugar].filter(Boolean).join(" · "),
      media,
    }),
  },
})
