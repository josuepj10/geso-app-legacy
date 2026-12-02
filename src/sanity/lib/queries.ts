import type { PortableTextBlock } from "next-sanity"

// Consultas GROQ del sitio y los tipos de lo que devuelven.
// Cada página consulta con las etiquetas (tags) de los tipos que usa; el webhook
// regenera esas páginas cuando se publica un documento de ese tipo.

// Botón: el PDF tiene prioridad sobre el enlace externo.
const BOTON = `textoBoton, "href": coalesce(documento.asset->url, enlace)`

export interface TarjetaArea {
  titulo: string
  slug: string
  imagen: string
}

export const AREAS = `*[_type == "area" && defined(slug.current)] | order(orden asc){
  titulo, "slug": slug.current, "imagen": imagen.asset->url
}`

export const AREAS_SLUGS = `*[_type == "area" && defined(slug.current)]{ "slug": slug.current }`

export interface TarjetaProyecto {
  _id: string
  titulo: string
  periodo?: string
  descripcion?: PortableTextBlock[]
  imagen: string
  textoBoton?: string
  href?: string
}

export interface Area {
  titulo: string
  descripcionSeo?: string
  introduccion?: string
  video?: { titulo?: string; url?: string }
  proyectos: TarjetaProyecto[]
}

export const AREA = `*[_type == "area" && slug.current == $slug][0]{
  titulo, descripcionSeo, introduccion, video,
  "proyectos": *[_type == "proyecto" && references(^._id)] | order(orden asc){
    _id, titulo, periodo, descripcion, "imagen": imagen.asset->url, ${BOTON}
  }
}`

export interface Noticia {
  _id: string
  titulo: string
  periodo?: string
  resumen?: string
  area: string
}

// Hasta 4 proyectos marcados "Mostrar en el inicio".
export const NOTICIAS = `*[_type == "proyecto" && destacado == true && defined(area->slug.current)]
  | order(coalesce(ordenInicio, 999) asc, _updatedAt desc)[0...4]{
  _id, titulo, periodo, resumen, "area": area->slug.current
}`

export interface TarjetaPublicacion {
  _id: string
  titulo: string
  periodo?: string
  descripcion?: PortableTextBlock[]
  imagen: string
  textoBoton?: string
  href?: string
}

export const PUBLICACIONES = `*[_type == "publicacion"] | order(orden asc){
  _id, titulo, periodo, descripcion, "imagen": portada.asset->url, ${BOTON}
}`

/** "Título" + "(periodo)" tal como se muestra en el sitio. */
export const tituloConPeriodo = (titulo: string, periodo?: string) =>
  periodo ? `${titulo} (${periodo})` : titulo

// ---------- Etapa 2: inicio, configuración y alianzas ----------

/** Imagen con su punto focal (hotspot), para encuadrarla con object-position. */
export interface ImagenConFoco {
  url: string
  alt?: string
  hotspot?: { x: number; y: number }
}

/** "70% 50%" a partir del punto focal elegido en el panel; sin punto focal, centrada. */
export const encuadre = (imagen?: ImagenConFoco) =>
  imagen?.hotspot
    ? `${Math.round(imagen.hotspot.x * 100)}% ${Math.round(imagen.hotspot.y * 100)}%`
    : undefined

export interface Diapositiva {
  _key: string
  imagen: ImagenConFoco
  titulo: string
  tituloLargo?: boolean
  texto?: string
  boton?: { texto?: string; enlace?: string }
}

export interface BloqueColabora {
  imagen: ImagenConFoco
  titulo: string
  descripcion?: string
  textoBoton?: string
  enlace?: string
}

export interface Inicio {
  diapositivas?: Diapositiva[]
  colabora?: BloqueColabora
}

export const INICIO = `*[_id == "inicio"][0]{
  diapositivas[]{ _key, titulo, tituloLargo, texto, boton,
    "imagen": imagen{ "url": asset->url, alt, hotspot{ x, y } } },
  colabora{ titulo, descripcion, textoBoton, enlace,
    "imagen": imagen{ "url": asset->url, hotspot{ x, y } } }
}`

export interface Configuracion {
  direccion?: string
  telefono?: string
  email?: string
  facebook?: string
  instagram?: string
  youtube?: string
  tiktok?: string
  enlaceDonar?: string
  enlaceVoluntariado?: string
  enlaceAlianzas?: string
}

export const CONFIGURACION = `*[_id == "configuracion"][0]{
  direccion, telefono, email, facebook, instagram, youtube, tiktok,
  enlaceDonar, enlaceVoluntariado, enlaceAlianzas
}`

export interface Alianza {
  _id: string
  nombre: string
  logo: string
}

export const ALIANZAS = `*[_type == "alianza" && defined(logo.asset)] | order(orden asc){
  _id, nombre, "logo": logo.asset->url
}`

// ---------- Eventos y GESO en medios ----------

const IMAGEN_OPCIONAL = `"imagen": imagen{ "url": asset->url, hotspot{ x, y } }`

export interface TarjetaEvento {
  _id: string
  titulo: string
  fechaInicio: string
  fechaFin?: string
  horario?: string
  modalidad?: "presencial" | "virtual" | "hibrida"
  lugar?: string
  descripcion?: PortableTextBlock[]
  imagen?: ImagenConFoco | null
  textoBoton?: string
  href?: string
}

export const EVENTOS = `*[_type == "evento" && defined(fechaInicio)] | order(fechaInicio asc){
  _id, titulo, fechaInicio, fechaFin, horario, modalidad, lugar, descripcion, ${IMAGEN_OPCIONAL}, ${BOTON}
}`

export interface TarjetaAparicion {
  _id: string
  titulo: string
  medio: string
  tipo?: string
  fecha: string
  resumen?: string
  imagen?: ImagenConFoco | null
  textoBoton?: string
  href?: string
}

export const APARICIONES = `*[_type == "aparicion" && defined(fecha)] | order(fecha desc){
  _id, titulo, medio, tipo, fecha, resumen, ${IMAGEN_OPCIONAL}, ${BOTON}
}`

/** Secciones opcionales que tienen contenido publicado (deciden menú, sitemap e indexación). */
export interface Secciones {
  eventos: boolean
  medios: boolean
}

export const SECCIONES = `{
  "eventos": count(*[_type == "evento" && defined(fechaInicio)]) > 0,
  "medios": count(*[_type == "aparicion" && defined(fecha)]) > 0
}`
