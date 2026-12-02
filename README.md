# Sitio web de la Fundación GESO

Código del sitio [www.fundaciongeso.com](https://www.fundaciongeso.com), de la Fundación Género y Sociedad (GESO), Costa Rica.

Es un sitio Next.js con páginas estáticas. El **carrusel y el bloque "Colabora" del inicio, las noticias del inicio, los proyectos, las áreas, las publicaciones, los eventos, las apariciones en medios, los logos de alianzas, el contacto del footer, las redes sociales (encabezado y footer) y los botones de Apóyanos** se editan en el panel de Sanity (`/admin`) y el sitio se actualiza solo: en unos 5 minutos, o en segundos si el webhook está configurado. Los textos fijos de Nosotros y Apóyanos y el menú siguen escritos en el código.

## Tecnología

| Pieza | Versión o servicio |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Contenido | Sanity (panel en `/admin` y en https://geso.sanity.studio, proyecto `81jm3n1f`, dataset `production`) |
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
| `SANITY_WRITE_TOKEN` | Solo local y temporal, para los importadores de `scripts/sanity/`. No va en Vercel |

## Cómo se publica

- Cada push a `main` se publica automáticamente en www.fundaciongeso.com.
- Cada pull request genera una vista previa en Vercel, con su enlace en el propio PR. Revisarla en móvil y escritorio antes de fusionar.
- No se trabaja directo sobre `main`: cada cambio va en su rama y entra por pull request.
- **Panel publicado en sanity.studio:** el mismo panel está en https://geso.sanity.studio, independiente de Vercel y del dominio. Esa copia no se actualiza con los despliegues: después de cambiar esquemas o `sanity.config.ts`, publicarla de nuevo con `npx sanity deploy` (requiere `npx sanity login` con una cuenta Administrador; la configuración está en `sanity.cli.ts`).
- **Contenido de Sanity:** no hace falta desplegar. Cada página vuelve a consultar Sanity como máximo cada 5 minutos (`REVALIDAR_CADA` en `src/sanity/lib/client.ts`), así que lo publicado en `/admin` aparece en la siguiente visita pasados esos minutos. Con el webhook configurado, aparece en segundos.

### Webhook de Sanity (opcional)

Requiere cargar `SANITY_REVALIDATE_SECRET` en Vercel y que `www.fundaciongeso.com` apunte al despliegue actual. En sanity.io/manage → proyecto → API → Webhooks:

| Campo | Valor |
| --- | --- |
| URL | `https://www.fundaciongeso.com/api/revalidate-tag` |
| Dataset | `production` |
| Eventos | Create, Update, Delete |
| Filtro | `_type in ["area", "proyecto", "publicacion", "inicio", "configuracion", "alianza", "evento", "aparicion"]` |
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
| Carrusel del inicio (fotos, títulos, textos y botones; de 1 a 5) | "Inicio" → Carrusel |
| Bloque "Colabora" del inicio | "Inicio" → Bloque Colabora |
| Noticias del inicio | Proyecto → "Mostrar en el inicio", resumen y posición |
| Proyectos de un área | "Proyectos por área" |
| Áreas de proyectos (tarjetas de /proyectos, introducción, video) | "Áreas de proyectos" |
| Publicaciones | "Publicaciones" |
| Eventos (próximos y anteriores, según la fecha) | "Eventos" |
| Notas, entrevistas y podcasts sobre GESO | "GESO en medios" |
| Botón de un proyecto o publicación | Texto del botón + PDF o enlace externo |
| Logos de "Somos miembros de" (Alianzas) | "Alianzas (logos)" |
| Dirección, teléfono y correo del footer | "Configuración del sitio" |
| Redes sociales (Facebook, Instagram, YouTube, TikTok) del encabezado y el footer | "Configuración del sitio" → Redes sociales |
| Enlaces de los botones de Apóyanos | "Configuración del sitio" → Botones de Apóyanos |

**En el código:**

| Quiero cambiar… | Archivo |
| --- | --- |
| Textos y enlaces del menú | `src/components/menu/menuItems.ts` |
| Páginas provisionales (Impacto, Términos) | `src/app/(sitio)/impacto/` y `src/app/(sitio)/terminos/` |
| Textos de las tarjetas de Apóyanos | `src/components/apoyanos/cardsVerticales.tsx` |
| Textos de Nosotros (Sobre GESO, Principios, Competencias, Alianzas) | `src/app/(sitio)/nosotros/` y `src/components/nosotrosComponents/` |
| Título y descripción de una página fija (SEO) | El `export const metadata` de su `page.tsx` |

"Inicio" y "Configuración del sitio" son documentos únicos: se editan y publican, pero no se crean ni se borran. Un campo vacío oculta lo que controla (por ejemplo, una red social sin enlace no muestra su ícono).

Eventos y GESO en medios aparecen en el submenú de Nosotros, en el sitemap y en Google solo cuando tienen al menos un elemento publicado; sin contenido muestran un aviso y llevan `noindex`. Un evento pasa solo de "Próximos" a "Anteriores" al día siguiente de su último día (hora de Costa Rica), y los próximos se publican con datos estructurados `Event`.

Formulario de voluntariado: no hay uno propio. Si GESO crea uno (por ejemplo en Google Forms), basta con pegar su enlace en "Configuración del sitio" → "Enlace de \"Postúlate como voluntaria/o\"".

Las tarjetas de proyecto alternan solas la imagen a izquierda y derecha. Un botón solo aparece si tiene texto y un PDF o enlace.

## Respaldo del contenido

El plan gratuito de Sanity solo guarda 3 días de historial y no tiene respaldos automáticos. Hacer un respaldo mensual (documentos e imágenes) y guardarlo en el Drive de GESO:

```bash
npx sanity login          # una sola vez, con una cuenta Administrador del proyecto
npx sanity dataset export production respaldos/respaldo-AAAA-MM.tar.gz
```

La carpeta `respaldos/` está en `.gitignore`: los respaldos no se suben a Git. Para recuperar el contenido: `npx sanity dataset import respaldos/respaldo-AAAA-MM.tar.gz production --replace` (reemplaza lo que haya en el panel; usar solo en caso de pérdida).

## Contenido inicial

`scripts/sanity/contenido-inicial.json` tiene el contenido que estaba en el código antes de conectar Sanity (5 áreas, 23 proyectos, 10 publicaciones), extraído con `scripts/sanity/extraer-contenido.mjs`. Se importó con:

```bash
node --env-file=.env.local scripts/sanity/importar-contenido.mjs
```

La segunda etapa (inicio, configuración y alianzas) se extrajo con `scripts/sanity/extraer-etapa2.mjs` a `scripts/sanity/contenido-etapa2.json` y se importó con:

```bash
node --env-file=.env.local scripts/sanity/importar-etapa2.mjs
```

Los importadores no sobrescriben documentos que ya existan en Sanity salvo que se agregue `--sobrescribir`, y aceptan `--simular` para revisar sin subir nada. No volver a usarlos una vez que GESO edite contenido en el panel.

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
