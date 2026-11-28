// Configuración de la CLI de Sanity (npx sanity …), por ejemplo para respaldos:
// npx sanity dataset export production respaldo.tar.gz
import { defineCliConfig } from "sanity/cli"
import { dataset, projectId } from "./src/sanity/env"

export default defineCliConfig({
  api: { projectId, dataset },
})
