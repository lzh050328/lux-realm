<script setup lang="ts">
import { defineAsyncComponent, ref, onUnmounted, watch } from 'vue'
import Home from './Home.vue'
import { pages, repository, routeFromHash } from './site'

const screens = {
  home: Home,
  tasks: defineAsyncComponent(() => import('./Tasks.vue')),
  monitor: defineAsyncComponent(() => import('./Monitor.vue')),
  orders: defineAsyncComponent(() => import('./Orders.vue')),
}
const route = ref(routeFromHash())
const dark = ref(false)
try {
  dark.value = localStorage.getItem('lux.appearance') === 'dark'
} catch {
  dark.value = false
}
watch(dark, value => {
  document.documentElement.dataset.mode = value ? 'dark' : 'light'
  try {
    localStorage.setItem('lux.appearance', document.documentElement.dataset.mode)
  } catch {
    console.info('外观偏好仅在本次访问中生效')
  }
}, { immediate: true })

function navigate() {
  route.value = routeFromHash()
  document.title = route.value === 'home' ? '鹿境 · LUX Realm'
    : pages[route.value].name + ' · ' + pages[route.value].category
  window.scrollTo(0, 0)
}
navigate()
window.addEventListener('hashchange', navigate)
onUnmounted(() => window.removeEventListener('hashchange', navigate))
</script>

<template>
  <header class="masthead">
    <div class="wrap top">
      <a class="logo" href="./"><img src="/mark.svg" alt="" width="36" height="36">鹿境</a>
      <nav aria-label="应用导航">
        <a v-for="(item, key) in pages" :key="key" :href="key === 'home' ? './' : '#' + key"
          :aria-current="key === route ? 'page' : undefined">{{ item.name }}</a>
      </nav>
      <div class="row">
        <button class="mode" :aria-label="dark ? '切换浅色' : '切换深色'" @click="dark = !dark">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7">
            <circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18Z" fill="currentColor"/>
          </svg>
        </button>
        <a :href="repository" target="_blank" rel="noopener noreferrer" class="repo">GitHub ↗</a>
      </div>
    </div>
  </header>
  <main :key="route" class="enter" :class="{ workspace: route !== 'home' }">
    <div v-if="route !== 'home'" class="wrap title-row">
      <div>
        <a class="back" href="./">‹ 返回作品集</a>
        <h1>{{ pages[route].name }} <span>{{ pages[route].category }}</span></h1>
      </div>
      <span class="tag">模拟数据 · 本地演示</span>
    </div>
    <component :is="screens[route]" />
  </main>
  <footer class="wrap spread">
    <span>鹿境 &nbsp; / &nbsp; LUX Realm</span>
    <a :href="repository" target="_blank" rel="noopener noreferrer">github.com/lzh050328/lux-realm ↗</a>
  </footer>
</template>

<style scoped>
.masthead { position: sticky; top: 0; z-index: 5; border-bottom: 1px solid var(--line); background: var(--surface); }
.top, nav, .logo, .title-row { display: flex; align-items: center; }
.top, .title-row { justify-content: space-between; gap: 16px; }
.top { min-height: 68px; }
.logo { font-size: 21px; font-weight: 700; gap: 8px; letter-spacing: -.03em; }
nav { gap: clamp(24px, 4vw, 62px); }
nav a { position: relative; color: var(--muted); padding-block: 22px; }
nav [aria-current] { color: var(--ink); font-weight: 650; }
nav [aria-current]::after { content: ''; position: absolute; height: 2px; bottom: 0; background: var(--blue); inset-inline: 0; }
.repo { font-weight: 600; font-size: 14px; }
.mode { display: grid; place-items: center; padding: 9px; border-radius: 50%; }
.workspace { background: var(--canvas); min-height: calc(100dvh - 152px); padding: 34px 0 60px; }
.title-row { margin-bottom: 28px; flex-wrap: wrap; }
.back { color: var(--muted); font-size: 14px; }
h1 { font-size: 36px; margin-top: 6px; letter-spacing: -.04em; }
h1 span { font-weight: 500; color: var(--muted); font-size: 19px; letter-spacing: 0; margin-left: 5px; }
footer { color: var(--muted); font-size: 13px; padding-block: 28px; }
@media(max-width: 680px) {
  .top { flex-wrap: wrap; gap: 0; padding-top: 9px; }
  nav { width: 100%; order: 3; justify-content: space-between; padding-inline: 4px; }
  nav a { padding-block: 12px; font-size: 14px; }
  .title-row { gap: 10px; margin-bottom: 20px; }
  .workspace { padding-top: 20px; }
  h1 { font-size: 29px; }
  h1 span { font-size: 16px; }
}
</style>
