'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { ActivityForm } from '@/components/activity'
import { ChoiceList } from '@/components/ui/controls'
import { FieldError, FormMessage, Hint, InlineField, TextField } from '@/components/ui/form'
import { BottomAction, Section } from '@/components/ui/layout'
import { SubmitButton } from '@/components/ui/submit-button'
import { createService, updateService, type ServiceErrors } from '@/lib/services/actions'
import {
  maxServiceNameLength,
  parseServicePrice,
  serviceCategories,
  type ServiceCategory,
} from '@/lib/services/catalog'

const categories = Object.entries(serviceCategories) as [ServiceCategory, string][]
const decimalFormat = new Intl.NumberFormat('ru-RU', {
  useGrouping: false,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** Новая услуга или исправление существующей (edit). */
export function ServiceForm({
  initialCategory,
  edit,
}: {
  initialCategory?: ServiceCategory
  edit?: { id: string; name: string; category: ServiceCategory; priceInGrosze: number }
}) {
  const router = useRouter()
  const [name, setName] = useState(edit?.name ?? '')
  const [category, setCategory] = useState<ServiceCategory | ''>(
    edit?.category ?? initialCategory ?? '',
  )
  const [price, setPrice] = useState(edit ? decimalFormat.format(edit.priceInGrosze / 100) : '')
  const [errors, setErrors] = useState<ServiceErrors>({})

  return (
    <ActivityForm
      className="contents"
      noValidate
      action={async (data) => {
        const result = edit ? await updateService(edit.id, data) : await createService(data)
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
        footer={
          <>
            {edit && (
              <Hint>
                Новая цена применится к новым посещениям. Сохранённые посещения сохранят
                прежнюю.
              </Hint>
            )}
            <FieldError id="service-error">{errors.name ?? errors.price}</FieldError>
          </>
        }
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
        <SubmitButton>{edit ? 'Сохранить изменения' : 'Сохранить услугу'}</SubmitButton>
      </BottomAction>
    </ActivityForm>
  )
}
