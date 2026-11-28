import type { StructureResolver } from "sanity/structure"

// Menú del panel, pensado para quien edita el contenido de GESO.
export const structure: StructureResolver = (S) =>
  S.list()
    .title("Contenido del sitio")
    .items([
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
    ])
