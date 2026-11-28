// Configuración de Sanity.
//
// El ID del proyecto y el dataset son públicos (aparecen en las direcciones de las
// imágenes del sitio), así que tienen un valor por defecto en el código: el sitio
// compila y funciona aunque no estén cargados en Vercel. Las variables de entorno
// solo hacen falta para apuntar a otro proyecto o dataset (ver .env.example).

export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "81jm3n1f"
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production"

// Fecha de la versión de la API de Sanity que usa el sitio. Cambiarla solo al revisar las notas de versión.
export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2026-03-01"
