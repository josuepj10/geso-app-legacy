// Etapa 2: extrae del código (tal como está en la rama indicada, por defecto main)
// el carrusel y el bloque "Colabora" del inicio, los datos del footer, los enlaces
// de Apóyanos y los logos de alianzas, y los guarda en scripts/sanity/contenido-etapa2.json.
//
// Uso (desde la raíz del proyecto): node scripts/sanity/extraer-etapa2.mjs [rama]
import ts from "typescript"
import { execFileSync } from "node:child_process"
import { writeFileSync } from "node:fs"
import { join } from "node:path"

const rama = process.argv[2] ?? "main"
const salida = join(process.cwd(), "scripts", "sanity", "contenido-etapa2.json")
const leerTexto = (ruta) => execFileSync("git", ["show", `${rama}:${ruta}`], { encoding: "utf8" })
const leer = (ruta) => ts.createSourceFile(ruta, leerTexto(ruta), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)

function buscar(nodo, condicion, encontrados = []) {
  if (condicion(nodo)) encontrados.push(nodo)
  ts.forEachChild(nodo, (hijo) => {
    buscar(hijo, condicion, encontrados)
  })
  return encontrados
}
const nombreEtiqueta = (el) => (ts.isJsxElement(el) ? el.openingElement.tagName : el.tagName).getText()
const atributos = (el) => {
  const res = {}
  for (const a of (ts.isJsxElement(el) ? el.openingElement.attributes : el.attributes).properties) {
    if (ts.isJsxAttribute(a) && a.initializer && ts.isStringLiteral(a.initializer)) res[a.name.getText()] = a.initializer.text
  }
  return res
}
const propiedades = (obj) => Object.fromEntries(obj.properties.filter(ts.isPropertyAssignment).map((p) => [p.name.getText(), p.initializer]))
const literal = (n) => (n && ts.isStringLiteral(n) ? n.text : undefined)
const espacios = (t) => t.replace(/\s+/g, " ").trim()
const slugify = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")

// Texto de un fragmento JSX en líneas: cada <div className="xl:pt-…"> y cada <br> empieza una línea nueva.
function lineas(nodo) {
  const res = { lineas: [""], largo: false }
  const recorrer = (n) => {
    if (ts.isParenthesizedExpression(n)) return recorrer(n.expression)
    if (ts.isJsxText(n)) {
      res.lineas[res.lineas.length - 1] += n.text
      return
    }
    if (ts.isJsxFragment(n)) return n.children.forEach(recorrer)
    if (!ts.isJsxElement(n) && !ts.isJsxSelfClosingElement(n)) return
    const etiqueta = nombreEtiqueta(n)
    const clase = atributos(n).className ?? ""
    if (etiqueta === "br") return res.lineas.push("")
    if (clase.includes("xl:text-[48px]")) res.largo = true
    if (etiqueta === "div" && clase.includes("xl:pt-")) res.lineas.push("")
    if (ts.isJsxElement(n)) n.children.forEach(recorrer)
  }
  recorrer(nodo)
  return { texto: res.lineas.map(espacios).filter(Boolean).join("\n"), largo: res.largo }
}

// ---------- Carrusel ----------
const slider = leer("src/components/landing/slider.tsx")
const declSlides = buscar(slider, (n) => ts.isVariableDeclaration(n) && n.name.getText() === "slides")[0]
const diapositivas = declSlides.initializer.elements.map((el, i) => {
  const p = propiedades(el)
  const titulo = lineas(p.title)
  const texto = p.text && !p.text.getText().startsWith("null") ? lineas(p.text).texto : undefined
  const boton = p.button && ts.isObjectLiteralExpression(p.button) ? propiedades(p.button) : null
  // El encuadre "object-[70%_center]" de la primera foto pasa a ser su punto focal en Sanity.
  const encuadre = slider.getText().includes('index === 0 ? "object-[70%_center]"') && i === 0 ? { x: 0.7, y: 0.5 } : undefined
  return {
    imagen: literal(p.image),
    alt: literal(p.alt),
    encuadre,
    titulo: titulo.texto,
    tituloLargo: titulo.largo,
    texto,
    boton: boton ? { texto: literal(boton.label), enlace: literal(boton.href) } : undefined,
  }
})

// ---------- Bloque "Colabora" ----------
const inicio = leer("src/app/(sitio)/page.tsx")
const imageButton = atributos(buscar(inicio, (n) => ts.isJsxSelfClosingElement(n) && nombreEtiqueta(n) === "ImageButton")[0])
const colabora = {
  imagen: imageButton.imageSrc,
  titulo: imageButton.title,
  descripcion: imageButton.description,
  textoBoton: imageButton.buttonText,
  enlace: imageButton.buttonHref,
}

// ---------- Footer ----------
const footer = leerTexto("src/components/footer.tsx")
const entre = (re) => (footer.match(re) || [])[1]
const configuracion = {
  direccion: [entre(/<p>Oficina:\s*([^<]+)<\/p>/), entre(/<p>(No\.[^<]+)<\/p>/)].map((l) => espacios(l ?? "")).join("\n"),
  telefono: espacios(entre(/href="tel:[^"]*"[^>]*>([^<]+)<\/a>/) ?? ""),
  email: espacios(entre(/href="mailto:[^"]*"[^>]*>([^<]+)<\/a>/) ?? ""),
  // Se quita el "#" final que tenía el enlace de Facebook.
  facebook: entre(/href="(https:\/\/www\.facebook\.com[^"]*)"/)?.replace(/#$/, ""),
  instagram: entre(/href="(https:\/\/www\.instagram\.com[^"]*)"/),
  youtube: entre(/href="(https:\/\/www\.youtube\.com[^"]*)"/),
}

// ---------- Enlaces de Apóyanos ----------
const apoyo = leerTexto("src/components/apoyanos/cardsVerticales.tsx")
const contacto = apoyo.match(/const CONTACTO = "([^"]+)"/)[1]
const asuntos = [...apoyo.matchAll(/encodeURIComponent\("([^"]+)"\)/g)].map((m) => m[1])
const enlace = (asunto) => `${contacto}?subject=${encodeURIComponent(asunto)}`
Object.assign(configuracion, {
  enlaceDonar: enlace(asuntos[0]),
  enlaceVoluntariado: enlace(asuntos[1]),
  enlaceAlianzas: enlace(asuntos[2]),
})

// ---------- Alianzas ----------
const marquee = leer("src/components/IconMarquee.tsx")
const declIconos = buscar(marquee, (n) => ts.isVariableDeclaration(n) && n.name.getText() === "icons")[0]
const alianzas = declIconos.initializer.elements.map((el, i) => {
  const p = propiedades(el)
  const nombre = literal(p.alt)
  return { _id: `alianza-${slugify(nombre.split(",")[0])}`, nombre, logo: literal(p.src), orden: i + 1 }
})

// ---------- Validar y guardar ----------
const faltan = [
  ...diapositivas.flatMap((d, i) => (!d.imagen || !d.alt || !d.titulo ? [`diapositiva ${i + 1}`] : [])),
  ...Object.entries({ ...colabora, ...configuracion }).filter(([, v]) => !v).map(([k]) => k),
  ...alianzas.filter((a) => !a.nombre || !a.logo).map((a) => a._id),
]
if (faltan.length) throw new Error(`Datos incompletos: ${faltan.join(", ")}`)

writeFileSync(salida, JSON.stringify({ diapositivas, colabora, configuracion, alianzas }, null, 2) + "\n", "utf8")
console.log(JSON.stringify({ diapositivas, colabora, configuracion, alianzas }, null, 2))
console.log(`\nGuardado en ${salida} (desde la rama ${rama})`)
