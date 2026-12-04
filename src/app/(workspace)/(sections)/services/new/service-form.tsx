'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { ActivityForm } from '@/components/activity'
import { SubmitButton } from '@/components/submit-button'
import { createService } from '@/lib/services/actions'
import {
  maxServiceNameLength,
  serviceCategories,
  type ServiceCategory,
} from '@/lib/services/catalog'

type ServiceErrors = NonNullable<Awaited<ReturnType<typeof createService>>['errors']>

export function ServiceForm({ initialCategory }: { initialCategory?: ServiceCategory }) {
  const router = useRouter()
  const [name, setName] = useState('')
  const [category, setCategory] = useState<string>(initialCategory ?? '')
  const [price, setPrice] = useState('')
  const [errors, setErrors] = useState<ServiceErrors>({})

  return (
    <ActivityForm
      className="grid gap-4"
      action={async (data) => {
        const result = await createService(data)
        if (result.errors) {
          setErrors(result.errors)
          return false
        }
        router.replace(`/services?category=${result.category}`)
      }}
      noValidate
    >
      <div className="grid gap-1.5 text-sm">
        <label htmlFor="service-name">Название</label>
        <input
          aria-describedby={errors.name ? 'service-name-error' : undefined}
          aria-invalid={Boolean(errors.name)}
          className="work-input"
          id="service-name"
          maxLength={maxServiceNameLength}
          name="name"
          onChange={(event) => setName(event.target.value)}
          required
          value={name}
        />
        {errors.name && (
          <p role="alert" id="service-name-error">
            {errors.name}
          </p>
        )}
      </div>
      <div className="grid gap-1.5 text-sm">
        <label htmlFor="service-category">Категория</label>
        <select
          aria-describedby={errors.category ? 'service-category-error' : undefined}
          aria-invalid={Boolean(errors.category)}
          className="work-input"
          id="service-category"
          name="category"
          onChange={(event) => setCategory(event.target.value)}
          required
          value={category}
        >
          <option value="">Выбери категорию</option>
          {Object.entries(serviceCategories).map(([value, label]) => (
            <option value={value} key={value}>
              {label}
            </option>
          ))}
        </select>
        {errors.category && (
          <p role="alert" id="service-category-error">
            {errors.category}
          </p>
        )}
      </div>
      <div className="grid gap-1.5 text-sm">
        <label htmlFor="service-price">Цена за единицу, zł</label>
        <input
          aria-describedby={errors.price ? 'service-price-error' : undefined}
          aria-invalid={Boolean(errors.price)}
          className="work-input tabular-nums"
          id="service-price"
          inputMode="decimal"
          name="price"
          onChange={(event) => setPrice(event.target.value)}
          required
          value={price}
        />
        {errors.price && (
          <p role="alert" id="service-price-error">
            {errors.price}
          </p>
        )}
      </div>

      {errors.form && (
        <p role="alert" className="text-sm">
          {errors.form}
        </p>
      )}
      <SubmitButton className="work-button work-button-primary w-full">
        Сохранить услугу
      </SubmitButton>
    </ActivityForm>
  )
}
