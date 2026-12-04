/** lastVisit — дата последнего посещения ГГГГ-ММ-ДД, если она известна. */
export type ClientOption = {
  id: string
  name: string
  lastVisit?: string | null
  /** «Моя клиентка» — иначе клиентка салона. */
  isOwn?: boolean
}

export const maxClientNameLength = 120
export const maxClientNoteLength = 2000

export function matchingClients<T extends ClientOption>(clients: T[], query: string) {
  const pattern = query.trim().toLocaleLowerCase('ru')
  return clients.filter(({ name }) => name.toLocaleLowerCase('ru').includes(pattern))
}

export function readClientFields(data: FormData) {
  const rawName = data.get('clientName')
  const rawNote = data.get('clientNote')
  // «own» — моя клиентка; без поля (например, из формы посещения) — клиентка салона.
  const isOwn = data.get('clientOwner') === 'own'
  const name = typeof rawName === 'string' ? rawName.trim() : ''
  const note = typeof rawNote === 'string' ? rawNote.trim() : ''
  const errors = {
    clientName: !name
      ? 'Введите имя или псевдоним.'
      : name.length > maxClientNameLength
        ? 'Имя слишком длинное.'
        : undefined,
    clientNote: note.length > maxClientNoteLength ? 'Заметка слишком длинная.' : undefined,
  }

  return { values: { name, note: note || null, isOwn }, errors }
}
