/** lastVisit — дата последнего посещения ГГГГ-ММ-ДД, если она известна. */
export type ClientOption = {
  id: string
  name: string
  lastVisit?: string | null
  /** «Мой клиент» — иначе клиент салона. */
  isOwn?: boolean
}

export const maxClientNameLength = 120
/** Пометка «Чей клиент». Значение уходит в форму полем clientOwner. */
export const clientOwnerOptions = [
  ['salon', 'Клиент салона'],
  ['own', 'Мой клиент'],
] as const
export type ClientOwner = (typeof clientOwnerOptions)[number][0]
export const maxClientNoteLength = 2000

export function matchingClients<T extends ClientOption>(clients: T[], query: string) {
  const pattern = query.trim().toLocaleLowerCase('ru')
  return clients.filter(({ name }) => name.toLocaleLowerCase('ru').includes(pattern))
}

export function readClientFields(data: FormData) {
  const rawName = data.get('clientName')
  const rawNote = data.get('clientNote')
  // «own» — мой клиент; без поля (например, из формы посещения) — клиент салона.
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
