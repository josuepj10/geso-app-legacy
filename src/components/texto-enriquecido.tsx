import { PortableText, type PortableTextBlock, type PortableTextComponents } from "next-sanity"

// Muestra el texto con formato que viene de Sanity (párrafos, viñetas, negrita, enlaces).
// Las etiquetas generadas (p, ul, li, strong) toman los estilos del contenedor de cada tarjeta.
const componentes: PortableTextComponents = {
  marks: {
    link: ({ value, children }) => {
      const href: string = value?.href ?? ""
      const externo = href.startsWith("http")
      return (
        <a
          href={href}
          className="text-geso-purple underline font-bold"
          {...(externo && { target: "_blank", rel: "noopener noreferrer" })}
        >
          {children}
        </a>
      )
    },
  },
}

export function TextoEnriquecido({ value }: { value?: PortableTextBlock[] }) {
  if (!value?.length) return null
  return <PortableText value={value} components={componentes} />
}
