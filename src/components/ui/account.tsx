'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'
import { ActivityForm } from '@/components/activity'
import { Button } from './button'
import { Group } from './layout'
import { Avatar, Row } from './row'
import { Sheet } from './sheet'
import { SubmitButton } from './submit-button'

/** Фото аккаунта в кружке; без фото или при ошибке загрузки — инициалы. */
function AccountPicture({ name, image }: { name: string; image: string | null }) {
  const [failed, setFailed] = useState(false)
  if (!image || failed) return <Avatar name={name} />
  return (
    <span className="ds-avatar" aria-hidden="true">
      <Image
        src={image}
        alt=""
        width={40}
        height={40}
        unoptimized
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
      />
    </span>
  )
}

/**
 * Кружок аккаунта справа от заголовка. Открывает панель «Аккаунт»: имя, почта и выход
 * с отменой. signOutAction — серверное действие выхода.
 */
export function AccountButton({
  name,
  email,
  image,
  signOutAction,
}: {
  name: string | null
  email: string
  image: string | null
  signOutAction: (data: FormData) => Promise<void>
}) {
  const sheet = useRef<HTMLDialogElement>(null)
  const label = name?.trim() || email

  return (
    <>
      <button
        type="button"
        className="ds-account"
        aria-label={`Аккаунт: ${label}`}
        aria-haspopup="dialog"
        onClick={() => sheet.current?.showModal()}
      >
        <AccountPicture name={label} image={image} />
      </button>
      <Sheet ref={sheet} title="Аккаунт">
        <Group>
          <Row
            leading={<AccountPicture name={label} image={image} />}
            title={label}
            subtitle={label === email ? 'Аккаунт Google' : email}
          />
        </Group>
        <p className="ds-subhead">
          Чтобы вернуться после выхода, понадобится снова войти через Google.
        </p>
        <ActivityForm action={signOutAction} className="ds-stack">
          <SubmitButton variant="danger">Выйти</SubmitButton>
          <Button variant="secondary" block onClick={() => sheet.current?.close()}>
            Отмена
          </Button>
        </ActivityForm>
      </Sheet>
    </>
  )
}
