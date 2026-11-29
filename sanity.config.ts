"use client"

// Configuración del panel de contenido (Sanity Studio), disponible en /admin.
import { defineConfig } from "sanity"
import { structureTool } from "sanity/structure"
import { esESLocale } from "@sanity/locale-es-es"
import { dataset, projectId } from "./src/sanity/env"
import { schemaTypes, tiposUnicos } from "./src/sanity/schemaTypes"
import { structure } from "./src/sanity/structure"

// En los documentos únicos (Inicio, Configuración) solo se permite publicar,
// descartar cambios y restaurar versiones: no duplicarlos ni borrarlos.
const accionesDeUnicos = new Set(["publish", "discardChanges", "restore"])

export default defineConfig({
  basePath: "/admin",
  title: "Fundación GESO",
  projectId,
  dataset,
  plugins: [structureTool({ structure }), esESLocale()],
  schema: {
    types: schemaTypes,
    templates: (anteriores) => [
      // Los documentos únicos no aparecen en "Crear nuevo".
      ...anteriores.filter(({ schemaType }) => !tiposUnicos.has(schemaType)),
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
  document: {
    actions: (acciones, { schemaType }) =>
      tiposUnicos.has(schemaType)
        ? acciones.filter(({ action }) => action && accionesDeUnicos.has(action))
        : acciones,
  },
})
