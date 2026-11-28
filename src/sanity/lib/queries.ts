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
