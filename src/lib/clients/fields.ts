export type ClientOption = { id: string; name: string }

export const maxClientNameLength = 120
export const maxClientNoteLength = 2000

export function matchingClients<T extends ClientOption>(clients: T[], query: string) {
  const pattern = query.trim().toLocaleLowerCase('ru')
  return clients.filter(({ name }) => name.toLocaleLowerCase('ru').includes(pattern))
}

export function readClientFields(data: FormData) {
  const rawName = data.get('clientName')
  const rawNote = data.get('clientNote')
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

  return { values: { name, note: note || null }, errors }
}
