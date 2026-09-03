import { format, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'

export function formatDate(date) {
  if (!date) return '-'

  return format(parseISO(date), 'dd/MM/yyyy', {
    locale: fr,
  })
}

export function formatDateLong(date) {
  if (!date) return '-'

  return format(parseISO(date), 'dd MMMM yyyy', {
    locale: fr,
  })
}