import type { Secciones } from "@/sanity/lib/queries"

// Menú principal del sitio (escritorio y celular).
export type MenuItem = {
  label: string
  href: string
  children?: { label: string; href: string }[]
}

// 

export const menuItems: MenuItem[] = [
  { label: "Inicio", href: "/" },
  {
    label: "Nosotros",
    href: "/nosotros",
    children: [
      { label: "Sobre GESO", href: "/nosotros/sobre-geso" },
      { label: "Competencias", href: "/nosotros/competencias-y-capacidades" },
      { label: "Principios", href: "/nosotros/principios" },
      { label: "Alianzas", href: "/nosotros/alianzas" },
    ],
  },
  { label: "Proyectos", href: "/proyectos" },
  { label: "Publicaciones", href: "/publicaciones-y-recursos" },
  { label: "Apóyanos", href: "/apoyanos" },
]

/**
 * Menú con las secciones opcionales que ya tienen contenido en el panel:
 * Eventos y GESO en medios se agregan al final del submenú de Nosotros.
 */
export function construirMenu(secciones: Secciones): MenuItem[] {
  const extra = [
    ...(secciones.eventos ? [{ label: "Eventos", href: "/eventos" }] : []),
    ...(secciones.medios ? [{ label: "GESO en medios", href: "/geso-en-medios" }] : []),
  ]
  return menuItems.map((item) =>
    item.href === "/nosotros" && item.children ? { ...item, children: [...item.children, ...extra] } : item
  )
}