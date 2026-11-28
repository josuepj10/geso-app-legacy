// Sube a Sanity el contenido de scripts/sanity/contenido-inicial.json:
// imágenes (desde public/) y documentos de áreas, proyectos y publicaciones.
//
// Uso (desde la raíz del proyecto):
//   node --env-file=.env.local scripts/sanity/importar-contenido.mjs --simular   # solo muestra qué haría
//   node --env-file=.env.local scripts/sanity/importar-contenido.mjs             # importa
//
// Requiere en .env.local: NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET y
// SANITY_WRITE_TOKEN (token temporal con permiso de escritura; borrarlo al terminar).
//
// Si alguno de los documentos ya existe en Sanity, no hace nada salvo que se agregue
// --sobrescribir. Esto evita borrar cambios hechos desde el panel.
import { createClient } from "@sanity/client"
import { createReadStream, readFileSync, existsSync } from "node:fs"
import { basename, join } from "node:path"

const simular = process.argv.includes("--simular")
const sobrescribir = process.argv.includes("--sobrescribir")
const raiz = process.cwd()
const { areas, proyectos, publicaciones } = JSON.parse(
  readFileSync(join(raiz, "scripts", "sanity", "contenido-inicial.json"), "utf8")
)

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET
const token = process.env.SANITY_WRITE_TOKEN
if (!projectId || !dataset) throw new Error("Faltan NEXT_PUBLIC_SANITY_PROJECT_ID o NEXT_PUBLIC_SANITY_DATASET en .env.local")
if (!simular && !token) throw new Error("Falta SANITY_WRITE_TOKEN en .env.local")

const client = createClient({ projectId, dataset, apiVersion: "2026-03-01", token, useCdn: false })

// Todas las imágenes deben existir antes de empezar.
const rutasImagen = [...new Set([...areas, ...proyectos, ...publicaciones].map((d) => d.imagen))]
const faltantes = rutasImagen.filter((r) => !existsSync(join(raiz, "public", r)))
if (faltantes.length) throw new Error(`Imágenes que no existen en public/: ${faltantes.join(", ")}`)

const sinVacios = (obj) => Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== "" && v !== undefined))
const imagen = (assetId) => ({ _type: "image", asset: { _type: "reference", _ref: assetId } })

console.log(`Proyecto ${projectId}, dataset ${dataset}`)
console.log(`${areas.length} áreas, ${proyectos.length} proyectos, ${publicaciones.length} publicaciones, ${rutasImagen.length} imágenes`)

// No pisar contenido que ya exista, salvo que se pida.
const ids = [...areas, ...proyectos, ...publicaciones].map((d) => d._id)
const existentes = await client.fetch(`*[_id in $ids]._id`, { ids })
if (existentes.length && !sobrescribir) {
  console.error(`\nYa existen ${existentes.length} documentos en Sanity (por ejemplo ${existentes[0]}).`)
  console.error("No se importó nada. Para reemplazarlos con el contenido del JSON, agrega --sobrescribir.")
  process.exit(1)
}
if (simular) {
  console.log("\nSimulación: no se subió nada. Ejecuta sin --simular para importar.")
  process.exit(0)
}

// 1. Imágenes (Sanity no duplica archivos idénticos).
const assetPorRuta = new Map()
for (const [i, ruta] of rutasImagen.entries()) {
  const asset = await client.assets.upload("image", createReadStream(join(raiz, "public", ruta)), {
    filename: basename(ruta),
  })
  assetPorRuta.set(ruta, asset._id)
  console.log(`  imagen ${i + 1}/${rutasImagen.length}: ${basename(ruta)}`)
}

// 2. Documentos, en una sola transacción.
const tx = client.transaction()
for (const a of areas) {
  tx.createOrReplace(
    sinVacios({
      _id: a._id,
      _type: "area",
      titulo: a.titulo,
      slug: { _type: "slug", current: a.slug },
      imagen: imagen(assetPorRuta.get(a.imagen)),
      descripcionSeo: a.descripcionSeo,
      introduccion: a.introduccion,
      video: a.video,
      orden: a.orden,
    })
  )
}
for (const p of proyectos) {
  tx.createOrReplace(
    sinVacios({
      _id: p._id,
      _type: "proyecto",
      titulo: p.titulo,
      periodo: p.periodo,
      area: { _type: "reference", _ref: `area-${p.area}` },
      descripcion: p.descripcion,
      imagen: imagen(assetPorRuta.get(p.imagen)),
      textoBoton: p.textoBoton,
      enlace: p.enlace,
      destacado: p.destacado ?? false,
      resumen: p.resumen,
      ordenInicio: p.ordenInicio,
      orden: p.orden,
    })
  )
}
for (const p of publicaciones) {
  tx.createOrReplace(
    sinVacios({
      _id: p._id,
      _type: "publicacion",
      titulo: p.titulo,
      periodo: p.periodo,
      descripcion: p.descripcion,
      portada: imagen(assetPorRuta.get(p.imagen)),
      textoBoton: p.textoBoton,
      enlace: p.enlace,
      orden: p.orden,
    })
  )
}
const resultado = await tx.commit()
console.log(`\nListo: ${resultado.results.length} documentos importados.`)
console.log("Recuerda borrar el token SANITY_WRITE_TOKEN de .env.local y de sanity.io/manage.")
