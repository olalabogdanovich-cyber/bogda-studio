import assert from 'node:assert/strict'
import test from 'node:test'
import { payoutSummary } from './summary.ts'

const weighted = (...visits: [total: number, percent: number][]) =>
  BigInt(visits.reduce((sum, [total, percent]) => sum + total * percent, 0))

test('долг после частичных выплат: 160 zł + 90 zł по 40%, получено 30 + 40 → долг 30 zł', () => {
  const summary = payoutSummary(weighted([16000, 40], [9000, 40]), BigInt(3000 + 4000))
  assert.equal(summary.accrued, BigInt(10000))
  assert.equal(summary.paid, BigInt(7000))
  assert.equal(summary.outstanding, BigInt(3000))
  assert.equal(summary.overpaid, BigInt(0))
})

test('разные проценты: 200 zł × 40% + 50 zł × 100% → 130 zł', () => {
  const summary = payoutSummary(weighted([20000, 40], [5000, 100]), BigInt(0))
  assert.equal(summary.accrued, BigInt(13000))
  assert.equal(summary.outstanding, BigInt(13000))
})

test('моя часть округляется до гроша один раз', () => {
  // 0,01 zł × 40% = 0,4 гроша и ещё раз 0,4 гроша → 0,8 → 1 грош.
  const summary = payoutSummary(weighted([1, 40], [1, 40]), BigInt(0))
  assert.equal(summary.accrued, BigInt(1))
})

test('выплачено больше моей части — переплата, долга нет', () => {
  const summary = payoutSummary(weighted([25000, 40]), BigInt(12000))
  assert.equal(summary.outstanding, BigInt(0))
  assert.equal(summary.overpaid, BigInt(2000))
})
