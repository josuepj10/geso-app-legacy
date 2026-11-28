import { defineArrayMember, defineType } from "sanity"

// Texto con formato básico para descripciones: párrafos, viñetas, negrita y enlaces.
// Se limita a lo que el diseño del sitio ya contempla.
export const textoEnriquecido = defineType({
  name: "textoEnriquecido",
  title: "Texto",
  type: "array",
  of: [
    defineArrayMember({
      type: "block",
      styles: [{ title: "Normal", value: "normal" }],
      lists: [{ title: "Viñetas", value: "bullet" }],
      marks: {
        decorators: [{ title: "Negrita", value: "strong" }],
        annotations: [
          {
            name: "link",
            type: "object",
            title: "Enlace",
            fields: [
              {
                name: "href",
                type: "url",
                title: "Dirección",
                description: "Una página web (https://…) o un correo (mailto:correo@dominio.com).",
                validation: (rule) => rule.required().uri({ scheme: ["http", "https", "mailto"] }),
              },
            ],
          },
        ],
      },
    }),
  ],
})
