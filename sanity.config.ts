"use client"

// Configuración del panel de contenido (Sanity Studio), disponible en /admin.
import { defineConfig } from "sanity"
import { structureTool } from "sanity/structure"
import { esESLocale } from "@sanity/locale-es-es"
import { dataset, projectId } from "./src/sanity/env"
import { schemaTypes } from "./src/sanity/schemaTypes"
import { structure } from "./src/sanity/structure"

export default defineConfig({
  basePath: "/admin",
  title: "Fundación GESO",
  projectId,
  dataset,
  plugins: [structureTool({ structure }), esESLocale()],
  schema: {
    types: schemaTypes,
    templates: (anteriores) => [
      ...anteriores,
      {
        // Al crear un proyecto desde "Proyectos por área", el área ya viene elegida.
        id: "proyecto-en-area",
        title: "Proyecto en esta área",
        schemaType: "proyecto",
        parameters: [{ name: "areaId", type: "string" }],
        value: ({ areaId }: { areaId: string }) => ({
          area: { _type: "reference", _ref: areaId },
        }),
      },
    ],
  },
})
