import assert from 'node:assert/strict'
import test from 'node:test'
import {
  accruedFromWeighted,
  fillPeriods,
  periodKeys,
  periodStart,
  trendPercent,
} from './income.ts'

test('неделя начинается в понедельник, месяц — первого числа', () => {
  assert.equal(periodStart('2026-12-04', 'week'), '2026-11-30')
  assert.equal(periodStart('2026-11-30', 'week'), '2026-11-30')
  assert.equal(periodStart('2026-12-06', 'week'), '2026-11-30')
  assert.equal(periodStart('2026-12-04', 'month'), '2026-12-01')
})

test('ключи последних периодов от старых к новым', () => {
  assert.deepEqual(periodKeys('month', '2026-12-04', 3), [
    '2026-10-01',
    '2026-11-01',
    '2026-12-01',
  ])
  assert.deepEqual(periodKeys('month', '2027-01-15', 2), ['2026-12-01', '2027-01-01'])
  assert.deepEqual(periodKeys('week', '2026-12-04', 3), [
    '2026-11-16',
    '2026-11-23',
    '2026-11-30',
  ])
})

test('пустые периоды получают нули', () => {
  const december = {
    start: '2026-12-01',
    accrued: 37800,
    tips: 0,
    visits: 2,
    services: 3,
    servicesTotal: 63000,
  }
  const filled = fillPeriods([december], ['2026-11-01', '2026-12-01'])
  assert.equal(filled[0].accrued, 0)
  assert.equal(filled[1], december)
})

test('моя часть и процент изменения', () => {
  // 420 zł × 40% + 210 zł × 100% = 378 zł
  assert.equal(accruedFromWeighted(42000 * 40 + 21000 * 100), 37800)
  assert.equal(trendPercent(112000, 100000), 12)
  assert.equal(trendPercent(90000, 100000), -10)
  assert.equal(trendPercent(50000, 0), null)
})
