import assert from 'node:assert/strict'
import test from 'node:test'
import { isAllowedEmail } from './allowlist.ts'

test('разрешает точный адрес из списка с учётом регистра и пробелов', () => {
  assert.equal(
    isAllowedEmail('Owner@example.com', 'other@example.com, owner@example.com '),
    true,
  )
})

test('запрещает неизвестные, отсутствующие адреса и пустой список', () => {
  assert.equal(isAllowedEmail('other@example.com', 'owner@example.com'), false)
  assert.equal(isAllowedEmail('owner@example.com.extra', 'owner@example.com'), false)
  assert.equal(isAllowedEmail(undefined, 'owner@example.com'), false)
  assert.equal(isAllowedEmail('owner@example.com', ' , '), false)
})
