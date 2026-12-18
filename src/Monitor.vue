<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
import { graphPath, samples, services, snapshot, windowSize, type Metric } from './telemetry.ts'

const metrics = {
  rate: { name: '请求速率', unit: '次/秒' },
  delay: { name: '响应延迟', unit: 'ms' },
  errors: { name: '错误率', unit: '%' },
}
const now = () => Math.floor(Date.now() / 1000)
const end = ref(now())
const live = ref(true)
const service = ref(0)
const metric = ref<Metric>('rate')
const index = ref(windowSize - 1)
const data = computed(() => samples(end.value, service.value))
const current = computed(() => data.value[index.value])
const values = computed(() => data.value.map(item => item[metric.value]))
const ceiling = computed(() => {
  const scale = metric.value === 'errors' ? 1 : 100
  return Math.ceil(Math.max(...values.value) / scale) * scale
})
const path = computed(() => graphPath(values.value, ceiling.value))
const cursor = computed(() => index.value * 800 / (windowSize - 1))
const height = computed(() => 240 * (1 - values.value[index.value] / ceiling.value))
const region = computed(() => services.map((name, id) => ({ name, ...snapshot(current.value.second, id) })))
const events = computed(() => data.value
  .map((item, tick) => ({ ...item, tick }))
  .filter((item,tick) => item.delay >= 250 && tick <= index.value && (!tick || data.value[tick-1].delay < 250))
  .reverse())
const timer = window.setInterval(() => {
  if (live.value) end.value = now()
}, 1000)
onUnmounted(() => window.clearInterval(timer))

function clock(second: number) {
  return new Date(second * 1000).toLocaleTimeString('zh-CN', { hour12: false })
}
function toggle() {
  live.value = !live.value
  if (live.value) {
    index.value = windowSize - 1
    end.value = now()
  }
}
function seek(tick: number) {
  live.value = false
  index.value = Math.max(0, Math.min(tick, windowSize - 1))
}
function selectTime(event: MouseEvent) {
  const rect = (event.currentTarget as SVGElement).getBoundingClientRect()
  seek(Math.round((event.clientX - rect.left) / rect.width * (windowSize-1)))
}
</script>

<template>
  <section class="wrap stack">
    <div class="spread">
      <div class="row">
        <select v-model="service" aria-label="监控服务">
          <option v-for="(name,id) in services" :key="name" :value="id">{{ name }}</option>
        </select>
        <span class="tag" :class="live?'ok':'wait'">{{ live ? '实时' : '回放' }} · {{ clock(current.second) }}</span>
      </div>
      <button class="secondary" @click="toggle">{{ live ? '暂停采样' : '返回实时' }}</button>
    </div>
    <div class="stats">
      <button v-for="(item,key) in metrics" :key="key" class="panel" :aria-pressed="key===metric" @click="metric=key">
        <small>{{ item.name }}</small>
        <b>{{ key==='errors'?current[key].toFixed(2):current[key] }} <small>{{ item.unit }}</small></b>
      </button>
      <div class="panel">
        <small>健康服务</small>
        <b>{{ region.filter(item=>item.delay<250).length }} <small>/ {{ services.length }}</small></b>
      </div>
    </div>
    <div class="boards">
      <div class="panel stack">
        <div class="spread">
          <h2>{{ metrics[metric].name }}趋势</h2>
          <small>{{ services[service] }} · 最近 {{ windowSize }} 秒</small>
        </div>
        <figure>
          <div class="axis">
            <small v-for="ratio in [1,.75,.5,.25,0]" :key="ratio">{{ ceiling*ratio }}</small>
          </div>
          <svg viewBox="0 0 800 240" preserveAspectRatio="none" @click="selectTime"
            role="img" :aria-label="metrics[metric].name+'折线图，使用下方时间轴选择采样点'">
            <path v-for="offset in [0,60,120,180,240]" :key="offset" :d="'M0 '+offset+'H800'" stroke="var(--line)" stroke-dasharray="5 5"/>
            <path :d="path+' L800 240H0Z'" fill="var(--blue)" opacity=".07"/>
            <path :d="path" fill="none" stroke="var(--blue)" stroke-width="2.6" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
            <path :d="'M'+cursor+' 0V240'" stroke="var(--muted)" stroke-dasharray="3 5"/>
            <circle :cx="cursor" :cy="height" r="5" fill="var(--blue)" stroke="var(--surface)" stroke-width="3"/>
          </svg>
          <div class="spread timestamps">
            <small v-for="tick in [0,30,60,89]" :key="tick">{{ clock(data[tick].second) }}</small>
          </div>
        </figure>
        <div>
          <label for="timeline" class="note">拖动回放 · {{ clock(current.second) }}</label>
          <input id="timeline" type="range" min="0" :max="windowSize-1" :value="index"
            @input="seek(($event.target as HTMLInputElement).valueAsNumber)">
        </div>
      </div>
      <aside class="panel">
        <h2>服务状态</h2>
        <p class="note">延迟达到 250 ms 时告警</p>
        <button v-for="(item,id) in region" :key="item.name" class="service" :aria-pressed="id===service" @click="service=id">
          <span class="spread">{{ item.name }}<b :class="{error:item.delay>=250}">{{ item.delay }} ms</b></span>
          <span class="track"><i :style="{width: Math.min(item.delay/5,100)+'%',background:item.delay>=250?'var(--bad)':'var(--blue)'}"></i></span>
        </button>
      </aside>
    </div>
    <div class="panel">
      <h3>延迟告警 · {{ services[service] }}</h3>
      <p v-if="!events.length" class="note">截至所选时刻，窗口内暂无告警。</p>
      <button v-for="event in events" :key="event.second" class="spread event" @click="seek(event.tick);metric='delay'">
        <span>{{ clock(event.second) }}　延迟升至 {{ event.delay }} ms</span>
        <span>定位采样点 →</span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.boards { display: grid; grid-template-columns: minmax(0, 2.2fr) minmax(260px,1fr); gap: 18px; }
.stats button { text-align: left; }
.stats [aria-pressed=true] { border-color: var(--blue); color: var(--blue); }
.stats small { letter-spacing: 0; font-weight: 500; }
figure { margin: 16px 4px 0 0; display: grid; grid-template-columns: 35px minmax(0, 1fr); gap: 15px 8px; }
.axis { display: flex; flex-direction: column; justify-content: space-between; margin-block: -10px; }
svg { width: 100%; height: 243px; overflow: visible; cursor: crosshair; }
.timestamps { grid-column: 2; }
figure small { font-size: 11px; }
input { width: 100%; margin: 12px 0 0; accent-color: var(--blue); }
aside p { margin: 6px 0 14px; }
.service { display: block; text-align: left; width: 100%; padding: 13px 0; font-size: 14px; }
.service[aria-pressed=true] { color: var(--blue); }
.track, i { display: block; height: 5px; border-radius: 3px; }
.track { background: var(--canvas); margin-top: 9px; }
.event { margin-top: 12px; width: 100%; font-size: 14px; }
.event span:last-child { color: var(--blue); }
@media(max-width:840px) {
  .boards { grid-template-columns: minmax(0,1fr); }
  svg { height: 185px; }
  .timestamps small:nth-child(2n+1):not(:first-child) { display: none; }
}
</style>
