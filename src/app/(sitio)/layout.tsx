import { SiteChrome } from "@/components/site-chrome"
import { SITE_URL } from "@/lib/site"

// Datos estructurados para que los buscadores identifiquen a GESO como ONG.
const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "NGO",
  name: "Fundación Género y Sociedad (GESO)",
  alternateName: "Fundación GESO",
  url: SITE_URL,
  logo: `${SITE_URL}/images/logo.png`,
  foundingDate: "1993",
  email: "info@generoysociedad.com",
  telephone: "+506 2271-2383",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Abedules II, No. 14-H, Curridabat",
    addressRegion: "San José",
    addressCountry: "CR",
  },
  sameAs: [
    "https://www.facebook.com/FundacionGESO",
    "https://www.instagram.com/fundaciongeso/",
    "https://www.youtube.com/channel/UCGghK4Q0ZFTG6lOay5qO1BQ",
  ],
}

// Layout de las páginas públicas (todo excepto el panel /admin).
export default function SitioLayout({ children }: { children: React.ReactNode }) {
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
