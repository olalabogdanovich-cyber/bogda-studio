'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { ActivityForm } from '@/components/activity'
import { ChoiceList } from '@/components/ui/controls'
import { FieldError, FormMessage, InlineField, TextField } from '@/components/ui/form'
import { BottomAction, Section } from '@/components/ui/layout'
import { SubmitButton } from '@/components/ui/submit-button'
import { createService } from '@/lib/services/actions'
import {
  maxServiceNameLength,
  parseServicePrice,
  serviceCategories,
  type ServiceCategory,
} from '@/lib/services/catalog'

type ServiceErrors = NonNullable<Awaited<ReturnType<typeof createService>>['errors']>

const categories = Object.entries(serviceCategories) as [ServiceCategory, string][]
const decimalFormat = new Intl.NumberFormat('ru-RU', {
  useGrouping: false,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function ServiceForm({ initialCategory }: { initialCategory?: ServiceCategory }) {
  const router = useRouter()
  const [name, setName] = useState('')
  const [category, setCategory] = useState<ServiceCategory | ''>(initialCategory ?? '')
  const [price, setPrice] = useState('')
  const [errors, setErrors] = useState<ServiceErrors>({})

  return (
    <ActivityForm
      className="contents"
      noValidate
      action={async (data) => {
        const result = await createService(data)
        if (result.errors) {
          setErrors(result.errors)
          return false
        }
        router.replace(`/services#${result.category}`)
      }}
    >
      <Section
        title="Услуга"
        invalid={Boolean(errors.name || errors.price)}
        footer={<FieldError id="service-error">{errors.name ?? errors.price}</FieldError>}
      >
        <TextField
          id="service-name"
          name="name"
          placeholder="Название, например «Маникюр с покрытием»"
          maxLength={maxServiceNameLength}
          autoComplete="off"
          value={name}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? 'service-error' : undefined}
          onChange={(event) => setName(event.target.value)}
        />
        <InlineField
          id="service-price"
          name="price"
          label="Цена за единицу"
          suffix="zł"
          inputMode="decimal"
          placeholder="0,00"
          value={price}
          aria-invalid={Boolean(errors.price)}
          aria-describedby={errors.price ? 'service-error' : undefined}
          onChange={(event) => setPrice(event.target.value)}
          onBlur={() => {
            const parsed = parseServicePrice(price)
            if (parsed !== null) setPrice(decimalFormat.format(parsed / 100))
          }}
        />
      </Section>

      <Section
        title="Категория"
        invalid={Boolean(errors.category)}
        footer={<FieldError>{errors.category}</FieldError>}
      >
        <ChoiceList
          name="category"
          label="Категория"
          value={category}
          options={categories}
          onChange={setCategory}
        />
      </Section>

      <FormMessage>{errors.form}</FormMessage>

      <BottomAction standalone>
        <SubmitButton>Сохранить услугу</SubmitButton>
      </BottomAction>
    </ActivityForm>
  )
}
