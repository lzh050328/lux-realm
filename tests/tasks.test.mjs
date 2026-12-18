import test from 'node:test'
import assert from 'node:assert/strict'
import { createTask, spent, advance, revise } from '../src/tasks.ts'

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

test('自定义清单按输入拆分，批准后锁定草稿', () => {
  const task = createTask('custom', '整理反馈，核对工单；同步摘要', 100)
  assert.equal(task.draft,'1. 整理反馈\n2. 核对工单\n3. 同步摘要')
  assert.equal(revise(task,'提前改稿'), false)
  for (let i=0; i<3; i++) advance(task,'run')
  assert.equal(revise(task,'   '),false)
  assert.ok(revise(task,'修订后的摘要'))
  advance(task,'approve')
  assert.equal(revise(task,'覆盖已交付内容'), false)
  assert.equal(task.draft,'修订后的摘要')
})
