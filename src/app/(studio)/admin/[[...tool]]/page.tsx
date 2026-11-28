// Panel de contenido de GESO (Sanity Studio). Pide iniciar sesión con la cuenta de Sanity.
// Está fuera del grupo (sitio), así que no lleva el menú ni los estilos del sitio.
import { NextStudio } from "next-sanity/studio"
import config from "../../../../../sanity.config"

export const dynamic = "force-static"

// Incluye robots: noindex, para que Google no indexe el panel.
export { metadata, viewport } from "next-sanity/studio"

export default function AdminPage() {
  return <NextStudio config={config} />
}
