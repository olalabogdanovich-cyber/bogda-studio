import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseVisitTime, shortTime, workspaceTime } from './time.ts'

// 4 декабря 2026 года Варшава живёт по UTC+1.
const warsaw = (hhmm: string) => new Date(`2026-12-04T${hhmm}:00+01:00`)

test('workspaceTime округляет до ближайших 20 минут по Варшаве', () => {
  assert.equal(workspaceTime(warsaw('14:27')), '14:20')
  assert.equal(workspaceTime(warsaw('14:31')), '14:40')
  assert.equal(workspaceTime(warsaw('14:50')), '15:00')
  assert.equal(workspaceTime(warsaw('09:05')), '09:00')
  assert.equal(workspaceTime(warsaw('23:55')), '23:40')
  assert.equal(workspaceTime(new Date('2026-07-01T10:10:00Z')), '12:20')
})

test('parseVisitTime принимает любое существующее время ЧЧ:ММ', () => {
  assert.equal(parseVisitTime('14:20'), '14:20')
  assert.equal(parseVisitTime(' 06:00 '), '06:00')
  assert.equal(parseVisitTime('23:40'), '23:40')
  assert.equal(parseVisitTime('14:25'), '14:25')
  assert.equal(parseVisitTime('14:60'), null)
  assert.equal(parseVisitTime('24:00'), null)
  assert.equal(parseVisitTime('9:20'), null)
  assert.equal(parseVisitTime(''), null)
  assert.equal(parseVisitTime(null), null)
})

test('shortTime убирает секунды', () => {
  assert.equal(shortTime('14:20:00'), '14:20')
})
