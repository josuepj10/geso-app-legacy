import Link from "next/link"
import { FaFacebookF, FaInstagram, FaTiktok, FaYoutube } from "react-icons/fa"
import type { Configuracion } from "@/sanity/lib/queries"

/** Enlaces de redes de "Configuración del sitio". Solo texto: se puede pasar a componentes de cliente. */
export type Redes = Pick<Configuracion, "facebook" | "instagram" | "youtube" | "tiktok">

const REDES = [
  { clave: "facebook", nombre: "Facebook", Icono: FaFacebookF },
  { clave: "instagram", nombre: "Instagram", Icono: FaInstagram },
  { clave: "youtube", nombre: "YouTube", Icono: FaYoutube },
  { clave: "tiktok", nombre: "TikTok", Icono: FaTiktok },
] as const

/** Íconos de redes sociales; una red sin enlace en el panel no se muestra. */
export function RedesSociales({
  redes,
  tamano,
  className,
  enlaceClassName,
}: {
  redes: Redes
  tamano: number
  className?: string
  enlaceClassName?: string
}) {
  const conEnlace = REDES.filter((r) => redes[r.clave])
  if (conEnlace.length === 0) return null
  return (
    <div className={className}>
      {conEnlace.map(({ clave, nombre, Icono }) => (
        <Link
          key={clave}
          href={redes[clave]!}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${nombre} de Fundación GESO`}
          className={enlaceClassName}
        >
          <Icono size={tamano} aria-hidden="true" />
        </Link>
      ))}
    </div>
  )
}

export const soloRedes = (config: Configuracion): Redes => ({
  facebook: config.facebook,
  instagram: config.instagram,
  youtube: config.youtube,
  tiktok: config.tiktok,
})
