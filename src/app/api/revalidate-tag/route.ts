// Recibe el aviso de Sanity al publicar (webhook) y regenera en segundos las páginas
// que usan ese tipo de contenido. Es opcional: sin él, las páginas se actualizan solas
// cada 5 minutos (ver src/sanity/lib/client.ts). Configuración del webhook: ver README.
import { revalidateTag } from "next/cache"
import { type NextRequest, NextResponse } from "next/server"
import { parseBody } from "next-sanity/webhook"

type WebhookPayload = { _type?: string }

export async function POST(req: NextRequest) {
  if (!process.env.SANITY_REVALIDATE_SECRET) {
    return new Response(
      "Webhook no configurado: falta SANITY_REVALIDATE_SECRET en las variables de entorno.",
      { status: 503 }
    )
  }

  const { isValidSignature, body } = await parseBody<WebhookPayload>(
    req,
    process.env.SANITY_REVALIDATE_SECRET,
    true // espera unos segundos a que el cambio se propague en Sanity
  )

  if (!isValidSignature) return new Response("Firma inválida", { status: 401 })
  if (!body?._type) return new Response("Cuerpo inválido", { status: 400 })

  revalidateTag(body._type, "max")
  return NextResponse.json({ revalidado: body._type })
}
