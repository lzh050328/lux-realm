export const regions = ['上海', '杭州', '深圳', '洛阳', '北京', '成都']
export const products = ['折叠旅行包', '真无线耳机', '便携咖啡杯', '无线键盘', '桌面阅读灯', '降噪耳罩', '亚麻收纳袋']
export const states = ['已付款', '待审核', '已退款', '已驳回'] as const
export type OrderState = typeof states[number]
export type Role = '运营' | '审核员' | '访客'
export type Action = '申请退款' | '同意退款' | '驳回申请'
export interface Order {
  id: string
  region: string
  product: string
  cents: number
  status: OrderState
}
export interface Change {
  action: Action
  actor: Role
  time: number
  result: OrderState
}
export type Changes = Record<string, Change[]>
export interface Query {
  keyword: string
  region: string
  status: string
}

export function generateOrder(index: number): Order {
  const seed = (index * 7919 + 73) % 104729
  return {
    id: 'LX' + (8600000 + index),
    region: regions[seed % regions.length],
    product: products[Math.floor(seed / 7) % products.length],
    cents: 2900 + (seed % 450) * 100,
    status: seed % 23 === 0 ? '待审核' : seed % 37 === 0 ? '已退款' : '已付款',
  }
}

export function stateOf(order: Order, changes: Changes) {
  return changes[order.id]?.at(-1)?.result ?? order.status
}

// 角色规则也在变更入口检查，避免切换身份后沿用旧按钮权限。
export function available(role: Role, status: OrderState): Action[] {
  if (role === '运营' && status === '已付款') return ['申请退款']
  if (role === '审核员' && status === '待审核') return ['同意退款', '驳回申请']
  return []
}

export function recordChange(order: Order, changes: Changes, actor: Role, action: Action): boolean {
  if (!available(actor, stateOf(order, changes)).includes(action)) return false
  const result: OrderState = action === '申请退款' ? '待审核' : action === '同意退款' ? '已退款' : '已驳回'
  const history = changes[order.id] ?? []
  changes[order.id] = [...history, { action, actor, time: Date.now(), result }]
  return true
}

export function summarize(orders: Order[], changes: Changes, query: Query) {
  const term = query.keyword.trim().toUpperCase()
  const rows: Order[] = []
  let pending = 0
  let refunded = 0
  let sales = 0
  for (const order of orders) {
    if (query.region && order.region !== query.region) continue
    if (term && !order.id.includes(term) && !order.product.includes(term)) continue
    const status = stateOf(order, changes)
    if (query.status && status !== query.status) continue
    rows.push(order)
    if (status === '待审核') pending++
    if (status === '已退款') refunded += order.cents
    else sales += order.cents
  }
  return { rows, sales, refunded, pending }
}
