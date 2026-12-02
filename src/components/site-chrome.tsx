import "@/app/globals.css"
import Footer from "@/components/footer"
import BarHeader from "@/components/menu/barheader"
import MovilMenu from "@/components/menu/movilMenu"
import { MotionProvider } from "@/components/motion-provider"
import { construirMenu } from "@/components/menu/menuItems"
import { soloRedes } from "@/components/redes-sociales"
import { obtenerConfiguracion } from "@/sanity/lib/configuracion"
import { obtenerSecciones } from "@/sanity/lib/secciones"

// Estructura común de las páginas públicas: menú, contenido y footer.
// Los estilos globales se cargan aquí (y no en el layout raíz) para que el
// panel de Sanity en /admin no reciba los estilos del sitio.
export async function SiteChrome({ children }: { children: React.ReactNode }) {
  const [config, secciones] = await Promise.all([obtenerConfiguracion(), obtenerSecciones()])
  const menu = construirMenu(secciones)

  return (
    <>
      {/* Enlace para saltar el menú con el teclado; solo se ve al recibir foco */}
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100]
                   focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-geso-purple
                   focus:font-semibold focus:shadow-lg"
      >
        Saltar al contenido
      </a>

      {/* Las animaciones se reducen si el sistema lo pide */}
      <MotionProvider>
        {/* Navbar fijo */}
        <BarHeader menu={menu} redes={soloRedes(config)} />

        {/* Menú móvil */}
        <div className="lg:hidden">
          <MovilMenu items={menu} />
        </div>

        {/* Contenido principal */}
        <main id="contenido" tabIndex={-1} className="pt-18 lg:pt-32 focus:outline-none">
          <div className="max-w-[1362px] mx-auto md:px-6 2xl:px-0 px-4">
            {children}
          </div>
        </main>

        {/* Footer */}
        <Footer config={config} />
      </MotionProvider>
    </>
  )
}
