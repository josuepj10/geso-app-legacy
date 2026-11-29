import { defineField, defineType } from "sanity"
import { TIPOS_DE_APARICION } from "../opciones"
import { avisoBotonSinDestino, camposBoton, fieldsetBoton } from "./camposComunes"

// Nota, entrevista o participación de GESO en un medio (página GESO en medios).
export const aparicion = defineType({
  name: "aparicion",
  title: "Aparición en medios",
  type: "document",
  fieldsets: [fieldsetBoton],
  fields: [
    defineField({
      name: "titulo",
      title: "Título",
      type: "string",
      description: "El título de la nota o del programa, tal como lo publicó el medio.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "medio",
      title: "Medio",
      type: "string",
      description: "Ejemplo: La Nación, Radio Universidad, Semanario Universidad.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "tipo",
      title: "Tipo",
      type: "string",
      options: { list: TIPOS_DE_APARICION },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "fecha",
      title: "Fecha de publicación",
      type: "date",
      options: { dateFormat: "DD/MM/YYYY" },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "resumen",
      title: "Resumen",
      type: "text",
      rows: 3,
      description: "Opcional. Una o dos frases sobre de qué trata (máximo 300 caracteres).",
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: "imagen",
      title: "Imagen",
      type: "image",
      description: "Opcional. Foto de la nota o logo del medio, en formato horizontal; se recorta automáticamente.",
      options: { hotspot: true },
    }),
    ...camposBoton.map((campo) =>
      campo.name === "textoBoton" ? { ...campo, initialValue: "Ver en el medio" } : campo
    ),
  ],
  validation: (rule) => rule.custom((doc) => avisoBotonSinDestino(doc as never)).warning(),
  orderings: [{ title: "Fecha (más reciente primero)", name: "fecha", by: [{ field: "fecha", direction: "desc" }] }],
  preview: {
    select: { title: "titulo", medio: "medio", fecha: "fecha", media: "imagen" },
    prepare: ({ title, medio, fecha, media }) => ({
      title,
      subtitle: [medio, fecha?.split("-").reverse().join("/")].filter(Boolean).join(" · "),
      media,
    }),
  },
})
