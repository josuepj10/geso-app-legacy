import { SiteChrome } from "@/components/site-chrome"
import { SITE_URL } from "@/lib/site"
import { obtenerConfiguracion, telefonoInternacional } from "@/sanity/lib/configuracion"

// Layout de las páginas públicas (todo excepto el panel /admin).
export default async function SitioLayout({ children }: { children: React.ReactNode }) {
  const config = await obtenerConfiguracion()

  // Datos estructurados para que los buscadores identifiquen a GESO como ONG.
  // Contacto y redes salen de "Configuración del sitio" en el panel.
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "NGO",
    name: "Fundación Género y Sociedad (GESO)",
    alternateName: "Fundación GESO",
    url: SITE_URL,
    logo: `${SITE_URL}/images/logo.png`,
    foundingDate: "1993",
    email: config.email,
    telephone: telefonoInternacional(config.telefono),
    address: config.direccion
      ? {
          "@type": "PostalAddress",
          streetAddress: config.direccion.split("\n").map((l) => l.trim()).filter(Boolean).join(" "),
          addressCountry: "CR",
        }
      : undefined,
    sameAs: [config.facebook, config.instagram, config.youtube, config.tiktok].filter(Boolean),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <SiteChrome>{children}</SiteChrome>
    </>
  )
}
