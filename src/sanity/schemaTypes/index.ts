import { alianza } from "./alianza"
import { area } from "./area"
import { configuracion } from "./configuracion"
import { inicio } from "./inicio"
import { proyecto } from "./proyecto"
import { publicacion } from "./publicacion"
import { textoEnriquecido } from "./textoEnriquecido"

export const schemaTypes = [inicio, configuracion, area, proyecto, publicacion, alianza, textoEnriquecido]

// Tipos de los que existe un solo documento (con ID fijo igual al nombre del tipo).
export const tiposUnicos = new Set(["inicio", "configuracion"])
