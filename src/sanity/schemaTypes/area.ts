import { defineField, defineType } from "sanity"

export const area = defineType({
  name: "area",
  title: "Área de proyectos",
  type: "document",
  fields: [
    defineField({
      name: "titulo",
      title: "Título",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Dirección de la página",
      type: "slug",
      description:
        "Parte final de la dirección: /proyectos/<esto>. Se genera desde el título. No la cambies una vez publicada, porque los enlaces existentes dejarían de funcionar.",
      options: { source: "titulo", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "imagen",
      title: "Imagen de la tarjeta",
      type: "image",
      description: "Se muestra en la página Proyectos. Formato horizontal; se recorta automáticamente.",
      options: { hotspot: true },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "descripcionSeo",
      title: "Descripción para Google",
      type: "text",
      rows: 3,
      description: "Resumen de la página que aparece en los resultados de búsqueda. Ideal: entre 120 y 160 caracteres.",
      validation: (rule) => rule.required().max(160).warning("Más de 160 caracteres se corta en Google."),
    }),
    defineField({
      name: "introduccion",
      title: "Introducción",
      type: "text",
      rows: 3,
      description: "Opcional. Párrafo bajo el título de la página del área.",
    }),
    defineField({
      name: "video",
      title: "Video",
      type: "object",
      description: "Opcional. Video de YouTube que se muestra en la página del área.",
      fields: [
        defineField({ name: "titulo", title: "Título del video", type: "string" }),
        defineField({
          name: "url",
          title: "Enlace de YouTube",
          type: "url",
          description: "Pega el enlace normal del video, por ejemplo https://www.youtube.com/watch?v=…",
          validation: (rule) => rule.uri({ scheme: ["https"] }),
        }),
      ],
    }),
    defineField({
      name: "orden",
      title: "Orden",
      type: "number",
      description: "Posición en la página Proyectos (1 = primera).",
      validation: (rule) => rule.required().integer().min(1),
    }),
  ],
  orderings: [{ title: "Orden", name: "orden", by: [{ field: "orden", direction: "asc" }] }],
  preview: {
    select: { title: "titulo", subtitle: "slug.current", media: "imagen" },
    prepare: ({ title, subtitle, media }) => ({ title, subtitle: subtitle ? `/proyectos/${subtitle}` : "", media }),
  },
})
