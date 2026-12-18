<script setup lang="ts">
import { computed, reactive, ref, shallowRef, toRaw, watch } from 'vue'
import { available, generateOrder, recordChange, regions, stateOf, states, summarize } from './orders.ts'
import type { Action, Changes, Order, Role } from './orders.ts'
import { useLocal } from './storage'

const role = ref<Role>('运营')
const query = reactive({ keyword: '', region: '', status: '' })
const page = ref(1)
const perPage = 10
const orders = Array.from({ length: 100000 }, (_, index) => generateOrder(index))
const { data: changes, warning } = useLocal<Changes>('lux.orders.v1', {})
const selected = shallowRef<Order>()
const dialog = ref<HTMLDialogElement>()
const feedback = ref('')
const sort = ref('default')

// 原始订单只读，跟踪稀疏的审批变更，列表只挂载当前页。
const result = computed(() => {
  const summary = summarize(orders, toRaw(changes.value), query)
  if (sort.value !== 'default') {
    const direction = sort.value === 'high' ? -1 : 1
    summary.rows.sort((left, right) => (left.cents - right.cents) * direction)
  }
  return summary
})
const pages = computed(() => Math.max(1, Math.ceil(result.value.rows.length / perPage)))
const visible = computed(() => result.value.rows.slice((page.value-1)*perPage, page.value*perPage))
watch([query,sort], () => { page.value = 1 })
watch(pages, value => { page.value = Math.min(value, page.value) })
const format = new Intl.NumberFormat('zh-CN', { style:'currency', currency:'CNY', maximumFractionDigits:0, minimumFractionDigits:0 })
const money = (cents: number) => format.format(cents/100)
const status = (order: Order) => stateOf(order, changes.value)

function reset() {
  Object.assign(query, { keyword: '', region: '', status: '' })
  sort.value = 'default'
  page.value = 1
}
function open(order: Order) {
  selected.value = order
  feedback.value = ''
  dialog.value?.showModal()
}
function apply(action: Action) {
  if (!selected.value) return
  const updated = { ...changes.value }
  if (recordChange(selected.value, updated, role.value, action)) {
    changes.value = updated
    feedback.value = action + '已记录'
  } else feedback.value = '当前身份或订单状态不允许此操作。'
}
</script>

<template>
  <section class="wrap stack">
    <div class="spread">
      <label class="row">当前角色
        <select v-model="role" aria-label="当前角色">
          <option>运营</option><option>审核员</option><option>访客</option>
        </select>
      </label>
      <p class="note">运营发起退款，审核员处理申请，访客仅可查看。</p>
    </div>
    <p v-if="warning" class="error">{{ warning }}</p>
    <div class="stats">
      <div class="panel"><small>筛选订单数</small><b>{{ result.rows.length.toLocaleString('zh-CN') }}</b></div>
      <div class="panel"><small>净成交金额</small><b>{{ money(result.sales) }}</b></div>
      <div class="panel"><small>待审核</small><b>{{ result.pending.toLocaleString('zh-CN') }}</b></div>
      <div class="panel"><small>已退金额</small><b>{{ money(result.refunded) }}</b></div>
    </div>
    <div class="panel stack">
      <div class="spread">
        <h2>订单列表</h2>
        <button class="secondary" @click="reset();query.status='待审核'">查看待审核</button>
      </div>
      <div class="filters">
        <input v-model="query.keyword" type="search" aria-label="搜索订单" placeholder="搜索订单号或商品名称">
        <select v-model="query.region" aria-label="地区">
          <option value="">全部地区</option>
          <option v-for="region in regions" :key="region">{{ region }}</option>
        </select>
        <select v-model="query.status" aria-label="订单状态">
          <option value="">全部状态</option>
          <option v-for="item in states" :key="item">{{ item }}</option>
        </select>
        <select v-model="sort" aria-label="排序">
          <option value="default">默认排序</option>
          <option value="high">金额从高到低</option>
          <option value="low">金额从低到高</option>
        </select>
        <button class="reset" @click="reset">重置</button>
      </div>
      <table v-if="visible.length">
        <thead><tr><th>订单编号</th><th>商品</th><th>地区</th><th>实付金额</th><th>状态</th><th>操作</th></tr></thead>
        <tbody>
          <tr v-for="order in visible" :key="order.id">
            <td>{{ order.id }}</td><td>{{ order.product }}</td><td>{{ order.region }}</td><td>{{ money(order.cents) }}</td>
            <td><span class="tag" :class="{ok:status(order)==='已付款',wait:status(order)==='待审核',bad:status(order)==='已驳回'}">{{ status(order) }}</span></td>
            <td><button @click="open(order)">详情 ›</button></td>
          </tr>
        </tbody>
      </table>
      <p v-else class="empty">没有匹配的订单，请更换关键词或重置筛选。</p>
      <div class="spread">
        <small>第 {{ page }} / {{ pages }} 页</small>
        <div class="row">
          <button class="secondary" :disabled="page===1" @click="page--">上一页</button>
          <button class="secondary" :disabled="page>=pages" @click="page++">下一页</button>
        </div>
      </div>
    </div>
    <dialog ref="dialog" aria-labelledby="detail-title" @close="selected=undefined">
      <div v-if="selected" class="stack">
        <div class="spread">
          <h2 id="detail-title">订单 {{ selected.id }}</h2>
          <button aria-label="关闭详情" class="close" @click="dialog?.close()">×</button>
        </div>
        <div class="spread">
          <span>{{ selected.product }} · {{ selected.region }}</span>
          <b>{{ money(selected.cents) }}</b>
        </div>
        <div><span class="tag">{{ status(selected) }}</span></div>
        <h3>操作记录</h3>
        <p v-if="!changes[selected.id]" class="note">暂无本地操作记录</p>
        <div v-for="change in changes[selected.id]" :key="change.action" class="spread">
          <span>{{ change.actor }} · {{ change.action }}</span>
          <small>{{ new Date(change.time).toLocaleString('zh-CN') }}</small>
        </div>
        <p class="note" role="status">{{ feedback || '使用模拟订单，操作不产生真实退款。' }}</p>
        <div class="row">
          <button v-for="action in available(role,status(selected))" :key="action"
            :class="action==='驳回申请'?'secondary':'primary'" @click="apply(action)">{{ action }}</button>
          <button class="secondary" @click="dialog?.close()">返回列表</button>
        </div>
      </div>
    </dialog>
  </section>
</template>

<style scoped>
.stats b { font-size: clamp(19px,2vw,29px); }
.filters { display: grid; gap: 12px; grid-template-columns: minmax(0,1fr) auto auto auto auto; }
.reset, td button { color: var(--blue); font-weight: 600; padding: 6px; }
table { border-collapse: collapse; width: 100%; font-size: 14px; }
tr { border-bottom: 1px solid var(--line); }
tbody tr:hover { background: var(--canvas); }
th, td { text-align: left; padding: 11px 10px; }
th { color: var(--muted); font-size: 13px; font-weight: 500; background: var(--canvas); }
td:first-child { font-family: Consolas, monospace; }
td:last-child, th:last-child { text-align: right; }
dialog { background: var(--surface); color: var(--ink); width: min(92%, 480px); padding: 26px; border: 1px solid var(--line); border-radius: 12px; }
dialog::backdrop { background: rgb(10 16 32 / .34); }
.close { font-size: 25px; padding: 0 8px; }
.empty { text-align: center; color: var(--muted); padding: 50px 0; }
@media(max-width:840px) {
  .filters { grid-template-columns: repeat(2, minmax(0,1fr)); gap: 8px; }
  .filters input { grid-column: 1/-1; }
  .filters select { font-size: 13px; padding: 10px 6px; }
  tbody, table { display: block; }
  thead { display: none; }
  tr { display: grid; grid-template-columns: 1fr 1fr; padding: 10px 0; align-items: center; }
  td { padding: 4px 0; }
  td:nth-child(even) { text-align: right; }
  .stats b { font-size: clamp(15px,4.4vw,22px); }
  .stats .panel { padding-inline: 10px; }
}
</style>
