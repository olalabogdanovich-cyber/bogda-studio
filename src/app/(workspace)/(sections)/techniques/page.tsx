import { IconButton } from '@/components/ui/button'
import { PlusIcon } from '@/components/ui/icons'
import { Footnote, LargeTitle, Screen, Section } from '@/components/ui/layout'
import { Row } from '@/components/ui/row'
import { SectionLink } from '@/components/ui/stat'
import { listTechniques } from '@/lib/techniques/queries'
import { techniqueCategories } from '@/lib/visits/technique'

export default async function TechniquesPage() {
  const techniques = await listTechniques()

  return (
    <Screen>
      <LargeTitle
        title="Технологии"
        action={
          <IconButton variant="glass" label="Добавить технологию" href="/techniques/new">
            <PlusIcon />
          </IconButton>
        }
      />
      {techniqueCategories.map(([category, label]) => {
        const items = techniques.filter((technique) => technique.category === category)
        return (
          <Section
            key={category}
            id={category}
            title={label}
            aside={
              <SectionLink href={`/techniques/new?category=${category}`}>Добавить</SectionLink>
            }
          >
            {items.length ? (
              items.map(({ id, name }) => (
                <Row key={id} href={`/techniques/${id}`} title={name} />
              ))
            ) : (
              <Row compact title={<span className="text-muted">Пока нет технологий</span>} />
            )}
          </Section>
        )
      })}
      <Footnote>
        Технология — то, как вы делаете работу, например «База + топ». В посещении её выбирают
        из этого списка, и название сохраняется в посещении, даже если потом его изменить.
      </Footnote>
    </Screen>
  )
}
