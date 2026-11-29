import type { StructureResolver } from "sanity/structure"

// Menú del panel, pensado para quien edita el contenido de GESO.
export const structure: StructureResolver = (S) =>
  S.list()
    .title("Contenido del sitio")
    .items([
      // Documentos únicos: se abren directamente, sin lista.
      S.listItem()
        .title("Inicio (carrusel y bloque Colabora)")
        .id("inicio")
        .child(S.document().schemaType("inicio").documentId("inicio").title("Inicio")),
      S.listItem()
        .title("Noticias del inicio")
        .child(
          S.documentList()
            .title("Proyectos que aparecen en el inicio")
            .apiVersion("2026-03-01")
            .filter('_type == "proyecto" && destacado == true')
            .defaultOrdering([{ field: "ordenInicio", direction: "asc" }])
        ),
      S.divider(),
      S.listItem()
        .title("Proyectos por área")
        .child(
          S.documentTypeList("area")
            .title("Elige un área")
            .defaultOrdering([{ field: "orden", direction: "asc" }])
            .child((areaId) =>
              S.documentList()
                .title("Proyectos")
                .apiVersion("2026-03-01")
                .schemaType("proyecto")
                .filter('_type == "proyecto" && area._ref == $areaId')
                .params({ areaId })
                .defaultOrdering([{ field: "orden", direction: "asc" }])
                .initialValueTemplates([
                  S.initialValueTemplateItem("proyecto-en-area", { areaId }),
                ])
            )
        ),
      S.documentTypeListItem("proyecto").title("Todos los proyectos"),
      S.documentTypeListItem("area").title("Áreas de proyectos"),
      S.divider(),
      S.documentTypeListItem("publicacion").title("Publicaciones"),
      S.listItem()
        .title("Eventos")
        .schemaType("evento")
        .child(
          S.documentTypeList("evento")
            .title("Eventos")
            .defaultOrdering([{ field: "fechaInicio", direction: "desc" }])
        ),
      S.listItem()
        .title("GESO en medios")
        .schemaType("aparicion")
        .child(
          S.documentTypeList("aparicion")
            .title("GESO en medios")
            .defaultOrdering([{ field: "fecha", direction: "desc" }])
        ),
      S.documentTypeListItem("alianza").title("Alianzas (logos)"),
      S.divider(),
      S.listItem()
        .title("Configuración del sitio")
        .id("configuracion")
        .child(
          S.document().schemaType("configuracion").documentId("configuracion").title("Configuración del sitio")
        ),
    ])
