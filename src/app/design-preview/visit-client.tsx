import { ClientPicker } from '@/components/client-picker'

const clients = ['Анна', 'Анна К.', 'Маша', 'Разовый визит'].map((name) => ({ id: name, name }))

export function VisitClient() {
  return <ClientPicker clients={clients} initial={clients[0]} />
}
