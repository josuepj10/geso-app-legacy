import { defineField, defineType } from "sanity"

const enlaceApoyo = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: "url",
    description:
      "Una página (https://…) o un correo (mailto:correo@dominio.com?subject=Asunto). Si lo dejas vacío, el botón no se muestra.",
    validation: (rule) => rule.uri({ scheme: ["http", "https", "mailto"] }),
    fieldset: "apoyanos",
  })

// Documento único con los datos que aparecen en todo el sitio (footer) y en Apóyanos.
export const configuracion = defineType({
  name: "configuracion",
  title: "Configuración del sitio",
  type: "document",
  fieldsets: [
    { name: "contacto", title: "Contacto (footer)", options: { collapsible: true, collapsed: false } },
    { name: "redes", title: "Redes sociales (encabezado y footer)", options: { collapsible: true, collapsed: false } },
    { name: "apoyanos", title: "Botones de Apóyanos", options: { collapsible: true, collapsed: false } },
  ],
  fields: [
    defineField({
      name: "direccion",
      title: "Dirección de la oficina",
      type: "text",
      rows: 2,
      description: "Presiona Enter para pasar a la segunda línea. En el sitio se antepone \"Oficina:\".",
      fieldset: "contacto",
    }),
    defineField({
      name: "telefono",
      title: "Teléfono",
      type: "string",
      description: "Tal como se muestra. Ejemplo: (506) 2271-2383. Debe incluir el código de país para que se pueda llamar desde el celular.",
      fieldset: "contacto",
    }),
    defineField({
      name: "email",
      title: "Correo electrónico",
      type: "email",
      fieldset: "contacto",
    }),
    defineField({ name: "facebook", title: "Facebook", type: "url", fieldset: "redes" }),
    defineField({ name: "instagram", title: "Instagram", type: "url", fieldset: "redes" }),
    defineField({ name: "youtube", title: "YouTube", type: "url", fieldset: "redes" }),
    defineField({ name: "tiktok", title: "TikTok", type: "url", fieldset: "redes" }),
    enlaceApoyo("enlaceDonar", "Enlace de \"Donar ahora\""),
    enlaceApoyo("enlaceVoluntariado", "Enlace de \"Postúlate como voluntaria/o\""),
    enlaceApoyo("enlaceAlianzas", "Enlace de \"Conversemos sobre alianzas\""),
  ],
  preview: { prepare: () => ({ title: "Configuración del sitio" }) },
})
