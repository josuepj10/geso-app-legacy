import { FaFacebookF, FaInstagram, FaYoutube } from "react-icons/fa";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import Image from "next/image";
import type { Configuracion } from "@/sanity/lib/queries";
import { telefonoInternacional } from "@/sanity/lib/configuracion";

// Contacto y redes vienen de "Configuración del sitio" en el panel de Sanity.
export default function Footer({ config }: { config: Configuracion }) {
  const lineasDireccion = (config.direccion ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
  const telefono = telefonoInternacional(config.telefono);
  const redes = [
    { href: config.facebook, nombre: "Facebook", Icono: FaFacebookF },
    { href: config.instagram, nombre: "Instagram", Icono: FaInstagram },
    { href: config.youtube, nombre: "YouTube", Icono: FaYoutube },
  ].filter((r) => r.href);

  return (
    <footer className="w-full bg-geso-purple text-white" >
      
      
      <div className="w-full max-w-[1420px] mx-auto px-6 lg:py-16 py-8">
        
        <div className="flex flex-col md:flex-row ">

          
          <div className="flex-shrink-0 mr-10 mb-8 gap-10">
            
            <Image src="/images/logo.png" alt="Fundación GESO" width={80} height={80} />
            
          </div>

          <div className="
           grid grid-cols-1 gap-10
           sm:grid-cols-2 
           md:grid-cols-2 
           lg:grid-cols-4 
           flex-1 w-full">

            
            <div className="flex flex-col gap-2 footer-links">
              <span className="font-bold mb-2 text-xl text-white">Nosotros</span>
              <Link href="/nosotros/alianzas" className="hover:underline">Alianzas</Link>
              <Link href="/nosotros/competencias-y-capacidades" className="hover:underline">Competencias</Link>
              <Link href="/nosotros/sobre-geso" className="hover:underline">Sobre GESO</Link>
              <Link href="/nosotros/principios" className="hover:underline">Principios</Link>
            </div>

            
            <div className="flex flex-col gap-2 footer-links">
              <span className="font-semibold mb-2 text-xl text-white">Enlaces rápidos</span>
              <Link href="/" className="hover:underline">Inicio</Link>
              <Link href="/proyectos" className="hover:underline">Proyectos</Link>
              <Link href="/publicaciones-y-recursos" className="hover:underline">Publicaciones</Link>
              <Link href="/apoyanos" className="hover:underline">Apóyanos</Link>
            </div>

            
            <div className="flex flex-col gap-2 ">
              <span className="font-semibold mb-2 text-xl text-white">Identidad legal</span>
              <p>Fundación Género y Sociedad - GESO.</p>
              <p>Fundación sin fines de lucro registrada en Costa Rica.</p>
              
            </div>

            
            <div className="flex flex-col gap-2 text-left "> {/* lg:justify-self-end acomodo a la derecha, problemas de gap con responsive*/}
              <span className="font-semibold mb-2 text-xl  text-white">Contacto</span>
              {lineasDireccion.map((linea, i) => (
                <p key={i}>{i === 0 ? `Oficina: ${linea}` : linea}</p>
              ))}
              {config.telefono && telefono && (
                <p>Teléfono: <a href={`tel:${telefono}`} className="hover:underline">{config.telefono}</a></p>
              )}
              {config.email && (
                <p>Email: <a href={`mailto:${config.email}`} className="hover:underline [overflow-wrap:anywhere]">{config.email}</a></p>
              )}

            </div>
          </div>

        </div>

        
        <hr className="border-t border-white my-8 w-full" />

        

        <div className="
          grid grid-cols-1 
          sm:grid-cols-2 
          lg:grid-cols-3 
          gap-14 
          w-full">
            
            
          <div className="flex flex-col gap-5">
            <span className="font-semibold text-xl text-white">Redes</span>
            <div className="flex gap-4 space-x-6 ">
              {redes.map(({ href, nombre, Icono }) => (
                <Link key={nombre} href={href!} target="_blank" rel="noopener noreferrer" aria-label={`${nombre} de Fundación GESO`} className="hover:text-geso-yellow">
                  <Icono size={30} />
                </Link>
              ))}
            </div>
          </div>

          
          <div className="flex flex-col gap-5 footer-links">
            <span className="font-semibold text-xl text-white">Creado por</span>
            <Link href="https://university.aacrom.com/" target="_blank" rel="noopener noreferrer" className="flex gap-8 flex-wrap ">
              <Image src="/images/aacrom.svg" alt="Aacrom" width={170} height={170} />
            </Link>
          </div>

          
          <div className="flex flex-col gap-5 lg:items-end">
            
            {/* asChild: el enlace toma el estilo de botón, sin anidar un botón dentro de un enlace */}
            <Button asChild className="w-fit bg-geso-yellow text-geso-purple rounded-3xl text-lg px-8 py-6 cursor-pointer hover:bg-geso-yellow">
              <Link href="/apoyanos">Colabora con nosotros</Link>
            </Button>
            
            <div className="text-gray-200 text-sm ">
              &copy; {new Date().getFullYear()} Fundación GESO. Todos los derechos reservados.
            </div>

          </div>

        </div>
      
      </div>
    </footer>
  );
}