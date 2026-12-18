import test from 'node:test'
import assert from 'node:assert/strict'
import { createTask, spent, advance } from '../src/tasks.ts'

test('拒绝越序审批及重复外发', () => {
  const task = createTask('report', '周报', 100)
  assert.equal(advance(task, 'approve'), false)
  for (let i = 0; i < 3; i++) advance(task, 'run')
  assert.equal(task.phase, 'approval')
  assert.equal(advance(task, 'run'), false)
  assert.equal(spent(task), 48)
  advance(task, 'approve')
  assert.equal(task.phase, 'done')
  assert.equal(advance(task, 'approve'), false)
  assert.equal(spent(task), 56)
})

test('驳回后可恢复，审批与恢复不重复收费', () => {
  const task = createTask('review', '验收', 100)
  for (let i = 0; i < 3; i++) advance(task, 'run')
  advance(task, 'reject')
  assert.equal(advance(task, 'approve'), false)
  const restored = JSON.parse(JSON.stringify(task))
  assert.ok(advance(restored, 'retry'))
  assert.equal(restored.phase, 'approval')
  assert.equal(spent(restored), 48)
})

test('不足以外发时暂停，追加预算后仍须审批', () => {
  const task = createTask('custom', '清单', 50)
  for (let i = 0; i < 3; i++) advance(task, 'run')
  advance(task, 'approve')
  assert.equal(task.phase, 'blocked')
  advance(task, 'fund')
  assert.equal(task.phase, 'approval')
  assert.equal(advance(task, 'run'), false)
  assert.ok(advance(task, 'approve'))
})

test('不接受空白标题、负数和小数分预算', () => {
  assert.throws(() => createTask('report', '   ', 30))
  for (const limit of [-1, 0, 2.5]) assert.throws(() => createTask('report', '周报', limit))
})
