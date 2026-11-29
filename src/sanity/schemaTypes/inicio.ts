import { defineArrayMember, defineField, defineType } from "sanity"

// Documento único con el contenido del inicio que no son las noticias:
// el carrusel de la parte superior y el bloque "Colabora" del final.
export const inicio = defineType({
  name: "inicio",
  title: "Inicio",
  type: "document",
  fields: [
    defineField({
      name: "diapositivas",
      title: "Carrusel",
      type: "array",
      description: "Diapositivas de la parte superior del inicio, en orden. La primera es el título principal de la página.",
      validation: (rule) => rule.required().min(1).max(5),
      of: [
        defineArrayMember({
          name: "diapositiva",
          title: "Diapositiva",
          type: "object",
          fields: [
            defineField({
              name: "imagen",
              title: "Foto",
              type: "image",
              description: "Foto de fondo, en formato horizontal. Usa el punto focal para elegir qué parte se ve en celulares.",
              options: { hotspot: true },
              validation: (rule) => rule.required(),
              fields: [
                defineField({
                  name: "alt",
                  title: "Descripción de la foto",
                  type: "string",
                  description: "Para personas que usan lector de pantalla. Ejemplo: Integrante de GESO habla durante un taller.",
                  validation: (rule) => rule.required(),
                }),
              ],
            }),
            defineField({
              name: "titulo",
              title: "Título",
              type: "text",
              rows: 2,
              description: "Presiona Enter para pasar a la segunda línea.",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "tituloLargo",
              title: "Título largo",
              type: "boolean",
              description: "Actívalo si el título es largo: se muestra con letra un poco más pequeña en pantallas grandes.",
              initialValue: false,
            }),
            defineField({
              name: "texto",
              title: "Texto",
              type: "text",
              rows: 3,
              description: "Opcional. Cada Enter es un salto de línea.",
            }),
            defineField({
              name: "boton",
              title: "Botón",
              type: "object",
              description: "Opcional. El botón aparece si tiene texto y enlace.",
              fields: [
                defineField({ name: "texto", title: "Texto del botón", type: "string" }),
                defineField({
                  name: "enlace",
                  title: "Enlace",
                  type: "url",
                  description: "Una página del sitio (/proyectos/…) o una dirección completa (https://…).",
                  validation: (rule) => rule.uri({ allowRelative: true, scheme: ["http", "https"] }),
                }),
              ],
            }),
          ],
          preview: {
            select: { title: "titulo", media: "imagen" },
            prepare: ({ title, media }) => ({ title: (title || "").replace(/\n/g, " "), media }),
          },
        }),
      ],
    }),
    defineField({
      name: "colabora",
      title: "Bloque \"Colabora\"",
      type: "object",
      description: "Recuadro con foto de fondo al final del inicio.",
      fields: [
        defineField({
          name: "imagen",
          title: "Foto de fondo",
          type: "image",
          options: { hotspot: true },
          validation: (rule) => rule.required(),
        }),
        defineField({ name: "titulo", title: "Título", type: "string", validation: (rule) => rule.required() }),
        defineField({ name: "descripcion", title: "Texto", type: "text", rows: 4 }),
        defineField({ name: "textoBoton", title: "Texto del botón", type: "string" }),
        defineField({
          name: "enlace",
          title: "Enlace del botón",
          type: "url",
          description: "Una página del sitio (/apoyanos) o una dirección completa (https://…).",
          validation: (rule) => rule.uri({ allowRelative: true, scheme: ["http", "https"] }),
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Inicio" }) },
})
