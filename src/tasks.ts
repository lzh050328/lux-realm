export const workflows = {
  report: {
    name: '经营周报',
    prompt: '汇总本周订单与退款数据，生成周报并发给运营组',
    steps: ['提取时间与指标', '汇总模拟订单', '撰写经营周报', '发送周报'],
    result: '本周成交 1,284 单，环比增加 6.3%。退款 27 单，退货原因以尺寸不符为主。建议补充商品规格图。',
  },
  review: {
    name: '代码交付',
    prompt: '检查登录模块的变更，生成回归清单并提交版本说明',
    steps: ['读取变更摘要', '识别受影响流程', '整理回归清单', '提交版本说明'],
    result: '回归范围包括登录、令牌续期和退出。重点复测连续输错密码后的锁定，以及两个窗口同时续期。',
  },
  custom: {
    name: '自定义任务',
    prompt: '整理新员工入职资料，拟定协作清单并同步给项目组',
    steps: ['提取任务目标', '划分协作职责', '编写执行清单', '同步至项目组'],
    result: '执行清单已生成。负责人确认输入材料，执行人整理初稿，复核人对照目标检查遗漏并归档。',
  },
}

export type Template = keyof typeof workflows
export type Phase = 'ready' | 'approval' | 'rejected' | 'done' | 'blocked'
export type Action = 'run' | 'approve' | 'reject' | 'retry' | 'fund'
export interface RecordItem {
  at: number
  detail: string
  cost: number
}
export interface Task {
  id: string
  kind: Template
  title: string
  draft: string
  limit: number
  progress: number
  phase: Phase
  history: RecordItem[]
}

export const labels: Record<Phase, string> = {
  ready: '待执行', approval: '待审批', rejected: '已驳回', done: '已完成', blocked: '预算不足',
}
// 模拟计费以分为单位，审查和恢复操作不重复计费。
export const costs = [6, 18, 24, 8]
export const amount = (cents: number) => '¥' + (cents / 100).toFixed(2)
export const spent = (task: Task) => task.history.reduce((total, entry) => total + entry.cost, 0)

/** 自定义任务以标点和换行拆分条目，每行保留原始目标。 */
export function makeDraft(kind: Template, title: string) {
  if (kind !== 'custom') return workflows[kind].result
  const items = title.split(/[，,。；;\n]+/).map(text => text.trim()).filter(Boolean)
  return (items.length ? items : [title]).map((text, index) => (index + 1) + '. ' + text).join('\n')
}

export function revise(task: Task, draft: string) {
  if (!['approval','rejected'].includes(task.phase) || !draft.trim() || draft.length > 1200) return false
  task.draft = draft.trim()
  task.history.push({ at: Date.now(), detail: '已修订交付草稿', cost: 0 })
  return true
}

export function createTask(kind: Template, title: string, limit: number): Task {
  if (!title.trim() || title.length > 180 || !Number.isSafeInteger(limit) || limit <= 0) {
    throw new RangeError('请检查任务内容和预算')
  }
  return {
    id: crypto.randomUUID(), kind, title: title.trim(), draft: makeDraft(kind, title), limit, progress: 0, phase: 'ready',
    history: [{ at: Date.now(), detail: '已创建任务，拆分为四个步骤', cost: 0 }],
  }
}

export function advance(task: Task, action: Action): boolean {
  const log = (detail: string, cost = 0) => task.history.push({ at: Date.now(), detail, cost })
  if (task.phase === 'approval' && action === 'reject') {
    task.phase = 'rejected'
    log('审批驳回，已拦截外发')
    return true
  }
  if (task.phase === 'rejected' && action === 'retry') {
    task.phase = 'approval'
    log('重新发起审批，沿用已生成的草稿')
    return true
  }
  if (task.phase === 'blocked' && action === 'fund') {
    task.limit += 50
    task.phase = task.progress === 3 ? 'approval' : 'ready'
    log('追加预算 ¥0.50')
    return true
  }
  // 外发步骤只接受审批动作。重复点击和越序调用都不能二次执行。
  const permitted = task.progress < 3
    ? task.phase === 'ready' && action === 'run'
    : task.phase === 'approval' && action === 'approve'
  if (!permitted) return false
  const cost = costs[task.progress]
  if (spent(task) + cost > task.limit) {
    task.phase = 'blocked'
    log('预算不足，暂停本步骤')
    return true
  }
  const step = workflows[task.kind].steps[task.progress]
  log(action === 'approve' ? '审批通过，已模拟' + step : step + '完成', cost)
  task.progress++
  if (task.progress === 3) {
    task.phase = 'approval'
    log('草稿已生成，等待人工审批')
  } else if (task.progress === 4) {
    task.phase = 'done'
  }
  return true
}
