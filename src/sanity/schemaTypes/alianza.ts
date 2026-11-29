import { defineField, defineType } from "sanity"

// Redes y organizaciones de las que GESO es miembro (cinta de logos en Nosotros → Alianzas).
export const alianza = defineType({
  name: "alianza",
  title: "Alianza",
  type: "document",
  fields: [
    defineField({
      name: "nombre",
      title: "Nombre de la organización",
      type: "string",
      description: "Nombre completo. Lo leen los lectores de pantalla en lugar del logo.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "logo",
      title: "Logo",
      type: "image",
      description: "Preferiblemente con fondo transparente o blanco. Se muestra en un cuadro de 96 × 96 px.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "orden",
      title: "Orden",
      type: "number",
      description: "Posición en la cinta (1 = primera).",
      validation: (rule) => rule.required().integer().min(1),
    }),
  ],
  orderings: [{ title: "Orden", name: "orden", by: [{ field: "orden", direction: "asc" }] }],
  preview: { select: { title: "nombre", media: "logo" } },
})
