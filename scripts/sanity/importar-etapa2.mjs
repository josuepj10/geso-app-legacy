// Etapa 2: sube a Sanity el contenido de scripts/sanity/contenido-etapa2.json:
// el documento "inicio" (carrusel y bloque Colabora), "configuracion" (contacto,
// redes y enlaces de Apóyanos) y las alianzas, con sus imágenes desde public/.
//
// Uso (desde la raíz del proyecto):
//   node --env-file=.env.local scripts/sanity/importar-etapa2.mjs --simular
//   node --env-file=.env.local scripts/sanity/importar-etapa2.mjs
//
// Requiere SANITY_WRITE_TOKEN (temporal, permiso Editor) en .env.local.
// Si alguno de los documentos ya existe, no hace nada salvo que se agregue --sobrescribir.
import { createClient } from "@sanity/client"
import { createReadStream, existsSync, readFileSync } from "node:fs"
import { basename, join } from "node:path"

const simular = process.argv.includes("--simular")
const sobrescribir = process.argv.includes("--sobrescribir")
const raiz = process.cwd()
const { diapositivas, colabora, configuracion, alianzas } = JSON.parse(
  readFileSync(join(raiz, "scripts", "sanity", "contenido-etapa2.json"), "utf8")
)

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "81jm3n1f"
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production"
const token = process.env.SANITY_WRITE_TOKEN
if (!simular && !token) throw new Error("Falta SANITY_WRITE_TOKEN en .env.local")

const client = createClient({ projectId, dataset, apiVersion: "2026-03-01", token, useCdn: false })

const rutas = [...new Set([...diapositivas.map((d) => d.imagen), colabora.imagen, ...alianzas.map((a) => a.logo)])]
const faltantes = rutas.filter((r) => !existsSync(join(raiz, "public", r)))
if (faltantes.length) throw new Error(`Imágenes que no existen en public/: ${faltantes.join(", ")}`)

console.log(`Proyecto ${projectId}, dataset ${dataset}`)
console.log(`Inicio (${diapositivas.length} diapositivas + Colabora), Configuración, ${alianzas.length} alianzas, ${rutas.length} imágenes`)

const ids = ["inicio", "configuracion", ...alianzas.map((a) => a._id)]
const existentes = await client.fetch(`*[_id in $ids || _id in $borradores]._id`, {
  ids,
  borradores: ids.map((id) => `drafts.${id}`),
})
if (existentes.length && !sobrescribir) {
  console.error(`\nYa existen ${existentes.length} documentos en Sanity (por ejemplo ${existentes[0]}).`)
  console.error("No se importó nada. Para reemplazarlos con el contenido del JSON, agrega --sobrescribir.")
  process.exit(1)
}
if (simular) {
  console.log("\nSimulación: no se subió nada. Ejecuta sin --simular para importar.")
  process.exit(0)
}

// 1. Imágenes
const asset = new Map()
for (const ruta of rutas) {
  const subido = await client.assets.upload("image", createReadStream(join(raiz, "public", ruta)), { filename: basename(ruta) })
  asset.set(ruta, subido._id)
  console.log(`  imagen: ${basename(ruta)}`)
}
const imagen = (ruta, extra = {}) => ({ _type: "image", asset: { _type: "reference", _ref: asset.get(ruta) }, ...extra })
const foco = (encuadre) =>
  encuadre
    ? {
        hotspot: { _type: "sanity.imageHotspot", x: encuadre.x, y: encuadre.y, width: 1, height: 1 },
        crop: { _type: "sanity.imageCrop", top: 0, bottom: 0, left: 0, right: 0 },
      }
    : {}
const sinVacios = (obj) => Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== "" && v !== undefined && v !== null))

// 2. Documentos
const tx = client.transaction()
tx.createOrReplace({
  _id: "inicio",
  _type: "inicio",
  diapositivas: diapositivas.map((d, i) =>
    sinVacios({
      _key: `diapositiva${i + 1}`,
      _type: "diapositiva",
      imagen: imagen(d.imagen, { alt: d.alt, ...foco(d.encuadre) }),
      titulo: d.titulo,
      tituloLargo: d.tituloLargo,
      texto: d.texto,
      boton: d.boton,
    })
  ),
  colabora: sinVacios({ ...colabora, imagen: imagen(colabora.imagen) }),
})
tx.createOrReplace({ _id: "configuracion", _type: "configuracion", ...sinVacios(configuracion) })
for (const a of alianzas) {
  tx.createOrReplace({ _id: a._id, _type: "alianza", nombre: a.nombre, logo: imagen(a.logo), orden: a.orden })
}
const resultado = await tx.commit()
console.log(`\nListo: ${resultado.results.length} documentos importados.`)
console.log("Recuerda borrar el token SANITY_WRITE_TOKEN de .env.local y revocarlo en sanity.io/manage.")
