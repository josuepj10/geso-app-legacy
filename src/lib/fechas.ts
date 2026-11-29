// Fechas del sitio en español de Costa Rica.
// Sanity guarda las fechas como "AAAA-MM-DD"; se leen en UTC para que no cambien de día.

const ZONA_HORARIA = "America/Costa_Rica"

const comoFecha = (iso: string) => new Date(`${iso}T00:00:00Z`)

const formatoLargo = new Intl.DateTimeFormat("es-CR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
})

/** Hoy en Costa Rica, como "AAAA-MM-DD" (se puede comparar con las fechas de Sanity). */
export const hoyEnCostaRica = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: ZONA_HORARIA,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date())

/** "5 de diciembre de 2026" */
export const fechaLarga = (iso: string) => formatoLargo.format(comoFecha(iso))

/** "5 de diciembre de 2026", o un rango: "5–7 de diciembre de 2026". */
export const rangoDeFechas = (inicio: string, fin?: string) =>
  !fin || fin === inicio ? fechaLarga(inicio) : formatoLargo.formatRange(comoFecha(inicio), comoFecha(fin))
