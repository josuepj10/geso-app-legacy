import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { SITE_URL } from "@/lib/site"

// Fuente servida desde el propio sitio (sin solicitud a Google Fonts).
const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" })

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Fundación Género y Sociedad (GESO)",
    template: "%s | Fundación GESO",
  },
  description:
    "Fundación costarricense que desde 1993 impulsa la equidad de género, la participación ciudadana y los derechos humanos en Costa Rica y Centroamérica.",
  openGraph: {
    siteName: "Fundación GESO",
    locale: "es_CR",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
}

// Layout raíz: compartido por el sitio, la página 404 y el panel /admin.
// El menú, el footer y los estilos del sitio están en (sitio)/layout.tsx.
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es" className={inter.variable} suppressHydrationWarning>
      <body
        className="antialiased text-base bg-white text-gray-900 overflow-x-hidden"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  )
}
