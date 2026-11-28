// Extrae el contenido que hoy está escrito en las páginas (arreglos `cards`, tarjetas
// del inicio y de /proyectos) y lo guarda en scripts/sanity/contenido-inicial.json,
// con las descripciones convertidas a Portable Text (el formato de texto de Sanity).
//
// Uso (desde la raíz del proyecto): node scripts/sanity/extraer-contenido.mjs
//
// Lee el código con el compilador de TypeScript, así que el texto se migra tal cual,
// con negritas, listas, saltos de línea y enlaces.
import ts from "typescript"
import { readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"

const raiz = process.cwd()
const sitio = join(raiz, "src", "app", "(sitio)")
const salida = join(raiz, "scripts", "sanity", "contenido-inicial.json")

// ---------- Utilidades ----------

const leer = (rel) =>
  ts.createSourceFile(rel, readFileSync(join(sitio, rel), "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)

function buscar(nodo, condicion, encontrados = []) {
  if (condicion(nodo)) encontrados.push(nodo)
  // forEachChild se detiene si la función devuelve algo, por eso no se devuelve nada aquí.
  ts.forEachChild(nodo, (hijo) => {
    buscar(hijo, condicion, encontrados)
  })
  return encontrados
}

const slugify = (texto) =>
  texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "")

const espacios = (texto) => texto.replace(/\s+/g, " ").trim()

// "Título (2018-2019) " -> { titulo: "Título", periodo: "2018-2019" }
function separarPeriodo(texto) {
  const limpio = espacios(texto)
  const m = limpio.match(/^(.*?)\s*\(([^()]*)\)$/)
  return m ? { titulo: m[1], periodo: m[2] } : { titulo: limpio, periodo: "" }
}

const nombreEtiqueta = (el) =>
  (ts.isJsxElement(el) ? el.openingElement.tagName : el.tagName).getText()

function atributos(el) {
  const attrs = ts.isJsxElement(el) ? el.openingElement.attributes : el.attributes
  const res = {}
  for (const a of attrs.properties) {
    if (!ts.isJsxAttribute(a) || !a.initializer) continue
    const nombre = a.name.getText()
    if (ts.isStringLiteral(a.initializer)) res[nombre] = a.initializer.text
  }
  return res
}

function propiedades(objeto) {
  const res = {}
  for (const p of objeto.properties) {
    if (!ts.isPropertyAssignment(p)) continue
    res[p.name.getText()] = p.initializer
  }
  return res
}

const textoLiteral = (nodo) => (nodo && (ts.isStringLiteral(nodo) || ts.isNoSubstitutionTemplateLiteral(nodo)) ? nodo.text : "")

// Misma regla que usa JSX para limpiar el texto entre etiquetas (Babel: cleanJSXElementLiteralChild).
function limpiarTextoJsx(texto) {
  const lineas = texto.split(/\r\n|\n|\r/)
  let ultimaConTexto = 0
  lineas.forEach((l, i) => { if (/[^ \t]/.test(l)) ultimaConTexto = i })
  let resultado = ""
  lineas.forEach((linea, i) => {
    let t = linea.replace(/\t/g, " ")
    if (i !== 0) t = t.replace(/^[ ]+/, "")
    if (i !== lineas.length - 1) t = t.replace(/[ ]+$/, "")
    if (t) {
      if (i !== ultimaConTexto) t += " "
      resultado += t
    }
  })
  return resultado
}

// ---------- JSX -> Portable Text ----------

function aPortableText(nodoJsx, prefijo) {
  const bloques = []
  let actual = null
  let nBloque = 0
  let nSpan = 0

  const nuevoBloque = (lista) => {
    actual = { _type: "block", _key: `${prefijo}b${nBloque++}`, style: "normal", markDefs: [], children: [] }
    if (lista) Object.assign(actual, { listItem: "bullet", level: 1 })
  }
  const cerrarBloque = () => {
    if (!actual) return
    const hijos = actual.children
    // Unir spans contiguos con las mismas marcas.
    const unidos = []
    for (const s of hijos) {
      const prev = unidos[unidos.length - 1]
      if (prev && prev.marks.join() === s.marks.join()) prev.text += s.text
      else unidos.push({ ...s })
    }
    if (unidos.length) {
      unidos[0].text = unidos[0].text.replace(/^\s+/, "")
      unidos[unidos.length - 1].text = unidos[unidos.length - 1].text.replace(/\s+$/, "")
    }
    actual.children = unidos.filter((s) => s.text.length > 0)
    if (actual.children.some((s) => s.text.trim())) bloques.push(actual)
    actual = null
  }
  const agregarTexto = (texto, marcas) => {
    if (!texto) return
    if (!actual) nuevoBloque(false)
    actual.children.push({ _type: "span", _key: `${prefijo}s${nSpan++}`, text: texto, marks: [...marcas] })
  }

  const recorrer = (nodo, marcas) => {
    if (ts.isJsxText(nodo)) return agregarTexto(limpiarTextoJsx(nodo.text), marcas)
    if (ts.isJsxExpression(nodo)) {
      const exp = nodo.expression
      if (exp && (ts.isStringLiteral(exp) || ts.isNoSubstitutionTemplateLiteral(exp))) agregarTexto(exp.text, marcas)
      return
    }
    if (ts.isJsxFragment(nodo)) return nodo.children.forEach((h) => recorrer(h, marcas))
    if (!ts.isJsxElement(nodo) && !ts.isJsxSelfClosingElement(nodo)) return

    const etiqueta = nombreEtiqueta(nodo)
    const hijos = ts.isJsxElement(nodo) ? nodo.children : []
    switch (etiqueta) {
      case "br":
        return agregarTexto("\n", marcas)
      case "p":
        cerrarBloque()
        nuevoBloque(false)
        hijos.forEach((h) => recorrer(h, marcas))
        return cerrarBloque()
      case "ul":
        cerrarBloque()
        for (const li of hijos) {
          if ((ts.isJsxElement(li) || ts.isJsxSelfClosingElement(li)) && nombreEtiqueta(li) === "li") {
            nuevoBloque(true)
            ;(ts.isJsxElement(li) ? li.children : []).forEach((h) => recorrer(h, marcas))
            cerrarBloque()
          }
        }
        return
      case "strong":
      case "b":
        return hijos.forEach((h) => recorrer(h, [...marcas, "strong"]))
      case "span": {
        // Un correo destacado se convierte en enlace mailto:.
        const texto = espacios(hijos.map((h) => (ts.isJsxText(h) ? h.text : "")).join(""))
        if (/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(texto)) {
          if (!actual) nuevoBloque(false)
          const clave = `${prefijo}l${actual.markDefs.length}`
          actual.markDefs.push({ _type: "link", _key: clave, href: `mailto:${texto}` })
          return agregarTexto(texto, [...marcas, clave])
        }
        return hijos.forEach((h) => recorrer(h, marcas))
      }
      default:
        return hijos.forEach((h) => recorrer(h, marcas))
    }
  }

  recorrer(nodoJsx, [])
  cerrarBloque()
  return bloques
}

function arregloCards(rel) {
  const archivo = leer(rel)
  const decl = buscar(archivo, (n) => ts.isVariableDeclaration(n) && n.name.getText() === "cards")[0]
  if (!decl || !ts.isArrayLiteralExpression(decl.initializer)) throw new Error(`${rel}: no se encontró "cards"`)
  return decl.initializer.elements.map((el) => propiedades(el))
}

function descripcionMetadata(rel) {
  const archivo = leer(rel)
  const decl = buscar(archivo, (n) => ts.isVariableDeclaration(n) && n.name.getText() === "metadata")[0]
  return textoLiteral(propiedades(decl.initializer).description)
}

function textoDeElemento(archivo, etiqueta) {
  const el = buscar(archivo, (n) => ts.isJsxElement(n) && nombreEtiqueta(n) === etiqueta)[0]
  return el ? espacios(el.children.map((h) => (ts.isJsxText(h) ? h.text : "")).join("")) : ""
}

// ---------- Áreas ----------

const indice = leer("proyectos/page.tsx")
const tarjetasArea = buscar(indice, (n) => ts.isJsxSelfClosingElement(n) && nombreEtiqueta(n) === "Card").map(atributos)

const areas = tarjetasArea.map((t, i) => {
  const slug = t.href.replace(/^\/proyectos\//, "")
  const rel = `proyectos/${slug}/page.tsx`
  const area = {
    _id: `area-${slug}`,
    titulo: t.title,
    slug,
    imagen: t.image,
    descripcionSeo: descripcionMetadata(rel),
    orden: i + 1,
  }
  // Género y comercio: introducción y video en lugar de tarjetas.
  const archivo = leer(rel)
  const iframe = buscar(archivo, (n) => (ts.isJsxSelfClosingElement(n) || ts.isJsxElement(n)) && nombreEtiqueta(n) === "iframe")[0]
  if (iframe) {
    const id = atributos(iframe).src.match(/embed\/([\w-]+)/)?.[1]
    area.introduccion = textoDeElemento(archivo, "p")
    area.video = { titulo: textoDeElemento(archivo, "h2"), url: `https://www.youtube.com/watch?v=${id}` }
  }
  return area
})

// ---------- Proyectos ----------

const proyectos = []
for (const area of areas) {
  let cards
  try {
    cards = arregloCards(`proyectos/${area.slug}/page.tsx`)
  } catch {
    continue // el área no tiene tarjetas (Género y comercio)
  }
  cards.forEach((c, i) => {
    const { titulo, periodo } = separarPeriodo(textoLiteral(c.title))
    const id = `proyecto-${slugify(titulo)}`
    proyectos.push({
      _id: id,
      titulo,
      periodo,
      area: area.slug,
      descripcion: aPortableText(c.text, `${id.slice(9, 15)}${i}`),
      imagen: textoLiteral(c.image),
      textoBoton: textoLiteral(c.button),
      enlace: textoLiteral(c.href),
      orden: i + 1,
    })
  })
}

// Noticias del inicio: tarjetas CardInicio -> proyectos destacados.
const inicio = leer("page.tsx")
const noticias = buscar(inicio, (n) => ts.isJsxSelfClosingElement(n) && nombreEtiqueta(n) === "CardInicio").map(atributos)
noticias.forEach((n, i) => {
  const p = proyectos.find((p) => (p.periodo ? `${p.titulo} (${p.periodo})` : p.titulo) === espacios(n.titulo))
  if (!p) throw new Error(`Noticia sin proyecto: ${n.titulo}`)
  if (`/proyectos/${p.area}` !== n.enlace) throw new Error(`La noticia "${n.titulo}" enlaza a ${n.enlace}, pero el proyecto está en ${p.area}`)
  Object.assign(p, { destacado: true, resumen: espacios(n.descripcion), ordenInicio: i + 1 })
})

// ---------- Publicaciones ----------

const publicaciones = arregloCards("publicaciones-y-recursos/page.tsx").map((c, i) => {
  const { titulo, periodo } = separarPeriodo(textoLiteral(c.title))
  const id = `publicacion-${slugify(titulo)}`
  return {
    _id: id,
    titulo,
    periodo,
    descripcion: aPortableText(c.text, `pub${i}`),
    imagen: textoLiteral(c.image),
    textoBoton: textoLiteral(c.button),
    enlace: textoLiteral(c.href),
    orden: i + 1,
  }
})

// ---------- Guardar ----------

const ids = [...areas, ...proyectos, ...publicaciones].map((d) => d._id)
const repetidos = ids.filter((id, i) => ids.indexOf(id) !== i)
if (repetidos.length) throw new Error(`IDs repetidos: ${repetidos.join(", ")}`)

writeFileSync(salida, JSON.stringify({ areas, proyectos, publicaciones }, null, 2) + "\n", "utf8")
console.log(`Áreas: ${areas.length}`)
for (const a of areas) console.log(`  ${a.orden}. ${a.titulo} — ${proyectos.filter((p) => p.area === a.slug).length} proyectos`)
console.log(`Proyectos: ${proyectos.length} (${proyectos.filter((p) => p.destacado).length} en el inicio)`)
console.log(`Publicaciones: ${publicaciones.length}`)
console.log(`Guardado en ${salida}`)
