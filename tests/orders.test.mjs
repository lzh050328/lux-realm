import test from 'node:test'
import assert from 'node:assert/strict'
import { generateOrder, summarize, recordChange, stateOf } from '../src/orders.ts'

const initial = { keyword: '', status:'', region:'' }
test('筛选十万条记录，商品与订单号可以精确定位', () => {
  const orders = Array.from({length:100000}, (_,index)=>generateOrder(index))
  assert.equal(summarize(orders,{},initial).rows.length,100000)
  const target = orders.at(-1)
  assert.deepEqual(summarize(orders,{}, {...initial,keyword:target.id.toLowerCase()}).rows,[target])
  assert.ok(summarize(orders,{}, {...initial,keyword:target.product}).rows.length>1)
  assert.equal(summarize(orders,{}, {...initial,keyword:'不存在'}).rows.length,0)
})

test('发起与审核分离，重复退款不会冲减两次', () => {
  const order = generateOrder(0)
  const changes = {}
  assert.equal(recordChange(order,changes,'访客','申请退款'),false)
  assert.ok(recordChange(order,changes,'运营','申请退款'))
  assert.equal(recordChange(order,changes,'运营','同意退款'),false)
  assert.equal(summarize([order],changes,initial).pending,1)
  assert.ok(recordChange(order,changes,'审核员','同意退款'))
  assert.equal(recordChange(order,changes,'审核员','同意退款'),false)
  assert.equal(stateOf(order,changes),'已退款')
  const result = summarize([order],changes,initial)
  assert.equal(result.refunded,order.cents)
  assert.equal(result.sales,0)
})

test('驳回后成交金额保持不变', () => {
  const order = generateOrder(0)
  const changes = {}
  recordChange(order,changes,'运营','申请退款')
  recordChange(order,changes,'审核员','驳回申请')
  assert.equal(stateOf(order,changes),'已驳回')
  assert.equal(summarize([order],changes,initial).sales,order.cents)
})
