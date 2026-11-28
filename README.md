# Sitio web de la Fundación GESO

Código del sitio [www.fundaciongeso.com](https://www.fundaciongeso.com), de la Fundación Género y Sociedad (GESO), Costa Rica.

Es un sitio Next.js con páginas estáticas. Los **proyectos, las áreas, las publicaciones y las noticias del inicio** se editan en el panel de Sanity (`/admin`) y el sitio se actualiza solo: en unos 5 minutos, o en segundos si el webhook está configurado. El resto del contenido (carrusel, Nosotros, Apóyanos, footer) todavía está escrito en el código.

## Tecnología

| Pieza | Versión o servicio |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Contenido | Sanity (panel en `/admin`, proyecto `81jm3n1f`, dataset `production`) |
| Estilos | Tailwind CSS 4, componentes de shadcn/ui (`button`, `sheet`) |
| Animaciones | framer-motion, Swiper (carrusel), Lottie (Apóyanos) |
| Hosting | Vercel, con despliegue automático desde `main` |
| Dominio y DNS | Cloudflare |
| Gestor de paquetes | pnpm |

## Requisitos

- Node.js 22.12 o superior
- pnpm
- Opcional: un archivo `.env.local` con las variables de `.env.example`

## Comandos

```bash
pnpm install      # instalar dependencias
pnpm dev          # servidor de desarrollo en http://localhost:3000 (panel en /admin)
pnpm build        # compilación de producción (lee el contenido de Sanity)
pnpm start        # servir la compilación de producción
pnpm lint         # revisar el código con ESLint
```

Antes de abrir un pull request, `pnpm lint` y `pnpm build` deben terminar sin errores.

## Variables de entorno

Están descritas en `.env.example`. **Ninguna es obligatoria:** el sitio compila y funciona sin configurar nada en Vercel. En local van en `.env.local` (Git lo ignora); en Vercel, en Settings → Environment Variables, para Production y Preview.

| Variable | Uso |
| --- | --- |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Opcional. Por defecto `81jm3n1f` (definido en `src/sanity/env.ts`) |
| `NEXT_PUBLIC_SANITY_DATASET` | Opcional. Por defecto `production` |
| `SANITY_REVALIDATE_SECRET` | Opcional. Activa el webhook (actualización en segundos); la misma en Vercel y en Sanity |
| `SANITY_WRITE_TOKEN` | Solo local y temporal, para `importar-contenido.mjs`. No va en Vercel |

## Cómo se publica

- Cada push a `main` se publica automáticamente en www.fundaciongeso.com.
- Cada pull request genera una vista previa en Vercel, con su enlace en el propio PR. Revisarla en móvil y escritorio antes de fusionar.
- No se trabaja directo sobre `main`: cada cambio va en su rama y entra por pull request.
- **Contenido de Sanity:** no hace falta desplegar. Cada página vuelve a consultar Sanity como máximo cada 5 minutos (`REVALIDAR_CADA` en `src/sanity/lib/client.ts`), así que lo publicado en `/admin` aparece en la siguiente visita pasados esos minutos. Con el webhook configurado, aparece en segundos.

### Webhook de Sanity (opcional)

Requiere cargar `SANITY_REVALIDATE_SECRET` en Vercel y que `www.fundaciongeso.com` apunte al despliegue actual. En sanity.io/manage → proyecto → API → Webhooks:

| Campo | Valor |
| --- | --- |
| URL | `https://www.fundaciongeso.com/api/revalidate-tag` |
| Dataset | `production` |
| Eventos | Create, Update, Delete |
| Filtro | `_type in ["area", "proyecto", "publicacion"]` |
| Proyección | `{_type}` |
| Método | POST |
| Secret | El valor de `SANITY_REVALIDATE_SECRET` |

## Estructura

```
src/
  app/
    (sitio)/              Páginas públicas y su layout (menú, footer, datos estructurados)
      proyectos/[slug]/   Página de cada área de proyectos (contenido desde Sanity)
    (studio)/admin/       Panel de Sanity
    api/revalidate-tag/   Webhook que regenera páginas al publicar en Sanity
    layout.tsx            Layout raíz (html, fuente, metadatos)
    not-found.tsx, robots.ts, sitemap.ts
  sanity/
    schemaTypes/          Tipos de contenido: área, proyecto, publicación
    structure.ts          Menú del panel
    lib/client.ts         Cliente y sanityFetch (consultas con caché por etiquetas)
    lib/queries.ts        Consultas GROQ y sus tipos
  components/
    site-chrome.tsx       Menú, contenido y footer comunes (carga los estilos del sitio)
    texto-enriquecido.tsx Texto con formato que viene de Sanity
    menu/, landing/, proyectos/, publicaciones/, nosotrosComponents/, apoyanos/, ui/
  lib/                    Utilidades (cn) y URL del sitio
sanity.config.ts          Configuración del panel (en español)
scripts/sanity/           Extracción e importación del contenido inicial
public/images/            Imágenes que siguen en el código
```

## Cómo cambiar el contenido

**En el panel de Sanity (`/admin`, sin tocar código):**

| Quiero cambiar… | Dónde |
| --- | --- |
| Noticias del inicio | Proyecto → "Mostrar en el inicio", resumen y posición |
| Proyectos de un área | "Proyectos por área" |
| Áreas de proyectos (tarjetas de /proyectos, introducción, video) | "Áreas de proyectos" |
| Publicaciones | "Publicaciones" |
| Botón de un proyecto o publicación | Texto del botón + PDF o enlace externo |

**En el código (hasta la siguiente etapa de Sanity):**

| Quiero cambiar… | Archivo |
| --- | --- |
| Textos y enlaces del menú | `src/components/menu/menuItems.ts` |
| Carrusel del inicio | `src/components/landing/slider.tsx` |
| Bloque "Colabora" del inicio | `src/app/(sitio)/page.tsx` |
| Botones de Apóyanos | `src/components/apoyanos/cardsVerticales.tsx` |
| Contacto y redes del footer | `src/components/footer.tsx` |
| Título y descripción de una página fija (SEO) | El `export const metadata` de su `page.tsx` |

Las tarjetas de proyecto alternan solas la imagen a izquierda y derecha. Un botón solo aparece si tiene texto y un PDF o enlace.

## Respaldo del contenido

El plan gratuito de Sanity no guarda el historial completo. Hacer un respaldo mensual y guardarlo en el Drive de GESO:

```bash
npx sanity dataset export production respaldo-AAAA-MM.tar.gz
```

## Contenido inicial

`scripts/sanity/contenido-inicial.json` tiene el contenido que estaba en el código antes de conectar Sanity (5 áreas, 23 proyectos, 10 publicaciones), extraído con `scripts/sanity/extraer-contenido.mjs`. Se importó con:

```bash
node --env-file=.env.local scripts/sanity/importar-contenido.mjs
```

El importador no sobrescribe documentos que ya existan en Sanity salvo que se agregue `--sobrescribir`. No volver a usarlo una vez que GESO edite contenido en el panel.

## Convenciones

- **Colores de marca:** usar los tokens definidos en `src/app/globals.css` (`geso-purple`, `geso-yellow`, `geso-ink`, `geso-line`), por ejemplo `bg-geso-purple` o `text-geso-ink`. No escribir colores hexadecimales en los componentes.
- **Imágenes en el código:** nombres en minúsculas, con guiones y sin tildes, espacios ni paréntesis. Formato `.webp`.
- **Texto alternativo:** describir las imágenes con información propia; usar `alt=""` en íconos decorativos y en fotos que solo repiten el título de su tarjeta.
- **Componentes de cliente:** agregar `"use client"` solo cuando el componente usa estado, efectos o eventos.
- **Un solo `h1` y un solo `<main>` por página:** el `<main>` ya está en `SiteChrome`.

## Cuentas

| Servicio | Uso | Administra |
| --- | --- | --- |
| GitHub | Repositorio | Por confirmar |
| Vercel | Hosting y vistas previas | Por confirmar |
| Cloudflare | Dominio `fundaciongeso.com` (vence cada 28 de diciembre) y DNS | Por confirmar |
| Sanity | Contenido (organización "Genero y Sociedad", proyecto GESO) | GESO |
| Google Search Console | Indexación y sitemap | Por configurar |

Lo recomendable es que todas las cuentas estén a nombre de GESO, con un correo institucional.
