import test from 'node:test'
import assert from 'node:assert/strict'
import { samples, snapshot, graphPath, services } from '../src/telemetry.ts'

test('回放的每个采样点都可按服务和秒数复现', () => {
  for (const service of services.keys()) {
    const data = samples(1800000000, service)
    assert.equal(data.length, 90)
    assert.deepEqual(data[15], snapshot(1800000000 - 74, service))
    assert.ok(data.every(item => item.rate > 0 && item.errors >= 0))
    assert.ok(data.some(item => item.delay >= 250))
  }
})

test('折线路径以窗口两端为边界', () => {
  assert.equal(graphPath([0, 50, 100], 100), 'M0.00 240.00 L400.00 120.00 L800.00 0.00')
})
