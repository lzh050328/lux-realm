<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { modules, pages } from './site'

const descriptions = {
  tasks: '拆分任务，审核外发步骤，逐笔查看执行成本。',
  monitor: '观察服务负载，暂停数据流，回放延迟峰值。',
  orders: '检索十万条订单，切换角色，处理退款申请。',
}
const showTech = ref(false)
const gallery = ref<HTMLElement>()
const details = ref<HTMLElement>()
async function inspect() {
  showTech.value = !showTech.value
  await nextTick()
  if (showTech.value) details.value?.scrollIntoView({ block: 'center' })
}
</script>

<template>
  <section class="wrap introduction">
    <div class="copy">
      <h1>LUX Realm<span>.</span></h1>
      <h2>鹿境 · 前端交互作品集</h2>
      <p>一笔订单，一次任务，一段数据流。<br>亲手操作，看看它们如何运转。</p>
      <div class="row">
        <button class="primary" @click="gallery?.scrollIntoView({ block: 'start' })">探索应用 <span>↓</span></button>
        <button class="more" :aria-expanded="showTech" @click="inspect">技术说明 {{ showTech ? '−' : '＋' }}</button>
      </div>
    </div>
    <img class="deer" src="/stag.png" width="1448" height="1086" fetchpriority="high" alt="银蓝色玻璃鹿抬起前蹄">
  </section>
  <section ref="gallery" class="collection">
    <div class="wrap">
      <div class="spread">
        <h2>应用展台</h2>
        <small>本地交互演示 · 使用模拟数据</small>
      </div>
      <div class="cards">
        <a v-for="(key,index) in modules" :key="key" :href="'#' + key" class="panel card" :class="key">
          <div class="spread"><small>0{{ index+1 }} / {{ ['WORKFLOW','OBSERVE','OPERATIONS'][index] }}</small>
            <span class="arrow" aria-hidden="true">↗</span>
          </div>
          <h3>{{ pages[key].name }}</h3>
          <b>{{ pages[key].category }}</b>
          <svg viewBox="0 0 300 108" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <g v-if="key === 'tasks'">
              <path d="M34 54H80C108 54 95 22 125 22H178C204 22 194 54 220 54H266M80 54C108 54 95 86 125 86H178C204 86 194 54 220 54" stroke-dasharray="5 4"/>
              <g v-for="(point,idx) in ['34 54','150 22','150 86','266 54']" :key="point" :transform="'translate('+point+')'">
                <rect x="-20" y="-20" width="40" height="40" rx="11" :fill="idx===0?'currentColor':'var(--surface)'"/>
                <path v-if="!idx" d="m-5 -8 13 8-13 8Z" fill="var(--surface)"/>
                <path v-else-if="idx===3" d="M-9 0l6 6L9 -6"/>
                <path v-else d="M-8 -6h16M-8 0h16M-8 6H2"/>
              </g>
            </g>
            <g v-else-if="key === 'monitor'">
              <path v-for="offset in [20,54,88]" :key="offset" :d="'M0 '+offset+'h300'" opacity=".14" stroke-dasharray="3 5"/>
              <path d="M0 80C20 78 23 40 45 51S75 103 100 70 125 46 145 52 163 14 190 14 210 73 238 60 266 27 300 30" stroke-width="3"/>
              <circle cx="190" cy="14" r="12" fill="currentColor" opacity=".12"/><circle cx="190" cy="14" r="5" fill="var(--surface)"/>
            </g>
            <g v-else>
              <rect v-for="(height,index) in [31,54,35,78,55,91,63,47,80,67,96,82]" :key="index"
                :x="index*25+4" :y="101-height" width="17" :height="height" rx="4" stroke="none" fill="currentColor" :opacity="index===10?1:.17+index*.039"/>
            </g>
          </svg>
          <p>{{ descriptions[key] }}</p>
        </a>
      </div>
      <div v-if="showTech" ref="details" class="panel details enter">
        <h2>技术说明</h2>
        <p>Vue 3 和 TypeScript 负责界面与交互。知序使用状态机控制审批和预算，天枢按秒生成采样，通过 SVG 展示选中时段，云台按条件筛选订单并分页渲染。</p>
        <p>任务记录、退款状态和外观偏好保存在当前浏览器。演示不调用真实 AI、飞书或支付服务，请使用示例内容。</p>
        <code>npm ci &amp;&amp; npm run dev</code>
      </div>
    </div>
  </section>
</template>

<style scoped>
.introduction { display: grid; grid-template-columns: 47% 53%; align-items: center; padding-block: clamp(45px, 4.6vw, 84px); }
.copy { padding-left: 3%; position: relative; z-index: 1; }
h1 { font-size: clamp(48px, 6.85vw, 98px); font-weight: 650; line-height: 1.06; letter-spacing: -.067em; white-space: nowrap; }
h1 span { color: var(--blue); }
.copy h2 { font-size: clamp(19px, 2vw, 29px); margin-top: 17px; font-weight: 600; }
.copy p { font-size: clamp(15px, 1.26vw, 18px); line-height: 1.8; margin: 20px 0 31px; color: var(--muted); }
.deer { display: block; width: 100%; height: auto; mix-blend-mode: multiply; }
[data-mode=dark] .deer { filter: invert(1) hue-rotate(180deg); mix-blend-mode: screen; }
.primary { padding: 12px 23px; font-size: 16px; }
.more { padding: 12px; color: var(--blue); }
.collection { background: var(--canvas); padding: 48px 0 64px; scroll-margin-top: 105px; }
.collection h2 { font-size: 31px; }
.cards { margin-top: 24px; display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 18px; }
.card { display: flex; flex-direction: column; --tone: var(--blue); }
.monitor { --tone: var(--good); }
.orders { --tone: #8a69d6; }
.card:hover { transform: translateY(-4px); color: var(--ink); border-color: var(--tone); }
.card small { font: 600 11px/1.4 Consolas, monospace; letter-spacing: .1em; }
.card h3 { font-size: 29px; margin-top: 9px; }
.card b { font-weight: 500; color: var(--muted); }
.arrow { font-size: 23px; line-height: 1; }
svg { width: 100%; margin: 30px 0; color: var(--tone); }
.card p, .details p { color: var(--muted); font-size: 14px; line-height: 1.8; }
.details { margin-top: 22px; }
.details p { max-width: 72ch; margin: 12px 0; }
code { color: var(--blue); }
@media (max-width: 760px) {
  .introduction, .cards { grid-template-columns: 1fr; }
  .introduction { text-align: center; padding: 44px 0 24px; gap: 34px; }
  h1 { font-size: clamp(43px, 13vw, 76px); }
  .copy { padding: 0; }
  .copy p { margin: 14px 0 20px; font-size: 14px; }
  .copy h2 { margin-top: 10px; }
  .row { justify-content: center; }
  .deer { max-width: 400px; justify-self: center; }
  .collection { padding-block: 30px; }
  .collection h2 { font-size: 24px; }
  .collection small { font-size: 11px; }
  .card { padding: 24px; }
  svg { height: 95px; margin: 20px 0; }
}
</style>
