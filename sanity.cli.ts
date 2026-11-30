// Configuración de la CLI de Sanity (npx sanity …): respaldos y publicación del panel.
// npx sanity dataset export production respaldo.tar.gz
import { defineCliConfig } from "sanity/cli"
import { dataset, projectId } from "./src/sanity/env"

export default defineCliConfig({
  api: { projectId, dataset },
  // El panel publicado en sanity.studio va en la raíz; en el sitio sigue en /admin
  // (esa ruta la define sanity.config.ts y la usa Next.js).
  project: { basePath: "/" },
  // Panel publicado en https://geso.sanity.studio (npx sanity deploy). Sin actualizaciones
  // automáticas: usa la misma versión de Sanity que el repositorio.
  deployment: { appId: "eii5ptbdijh42azy75jf55em", autoUpdates: false },
  // El panel no usa Tailwind: sin esto, Vite intentaría cargar postcss.config.mjs del sitio.
  vite: (config) => ({ ...config, css: { ...config.css, postcss: { plugins: [] } } }),
})
