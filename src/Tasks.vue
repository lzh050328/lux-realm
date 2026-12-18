<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { advance, amount, costs, createTask, labels, revise, spent, workflows, type Task, type Template } from './tasks.ts'
import { useLocal } from './storage'

const sample = createTask('report', workflows.report.prompt, 100)
for (let i = 0; i < 3; i++) advance(sample, 'run')
const { data: tasks, warning } = useLocal<Task[]>('lux.tasks.v2', [sample])
const selected = ref(tasks.value[0]?.id)
const task = computed(() => tasks.value.find(item => item.id === selected.value))
const kind = ref<Template>('review')
const title = ref(workflows.review.prompt)
const budget = ref(100)
const error = ref('')
const editing = ref(false)
const draft = ref('')
watch(selected, () => { editing.value = false })

function save() {
  if (task.value && revise(task.value, draft.value)) editing.value = false
}

function choose(template: Template) {
  kind.value = template
  title.value = template === 'custom' ? '' : workflows[template].prompt
  error.value = ''
}

function submit() {
  error.value = ''
  if (!title.value.trim()) {
    error.value = '请填写任务目标。'
    return
  }
  const duplicate = tasks.value.find(item => item.title === title.value.trim() && item.phase !== 'done')
  if (duplicate) {
    selected.value = duplicate.id
    error.value = '相同任务尚未完成，已打开原记录。'
    return
  }
  const next = createTask(kind.value, title.value, budget.value)
  tasks.value.unshift(next)
  selected.value = next.id
  document.getElementById('execution')?.scrollIntoView({ block: 'start' })
}
</script>

<template>
  <div class="wrap task-grid">
    <aside class="stack">
      <form class="panel stack" @submit.prevent="submit">
        <h2>新建任务</h2>
        <div class="options">
          <button v-for="(template, key) in workflows" :key="key" type="button"
            :aria-pressed="kind===key" @click="choose(key)">{{ template.name }}</button>
        </div>
        <label>任务目标
          <textarea v-model="title" rows="4" maxlength="180" placeholder="用逗号或换行分隔任务，生成协作清单"></textarea>
        </label>
        <label class="spread">执行预算
          <select v-model="budget" aria-label="执行预算">
            <option v-for="value in [30,50,100,200]" :key="value" :value="value">{{ amount(value) }}</option>
          </select>
        </label>
        <button class="primary">创建并拆分</button>
        <p v-if="error" role="alert" class="error">{{ error }}</p>
      </form>
      <div class="panel">
        <h3>任务记录 · {{ tasks.length }}</h3>
        <div class="history">
          <button v-for="item in tasks" :key="item.id" :aria-pressed="item.id===selected"
            @click="selected=item.id; error=''">
            <strong>{{ item.title }}</strong>
            <small>{{ labels[item.phase] }} · {{ amount(spent(item)) }}</small>
          </button>
        </div>
      </div>
    </aside>
    <div id="execution" class="stack">
      <p v-if="warning" class="error" role="alert">{{ warning }}</p>
      <template v-if="task">
        <section class="panel stack">
          <div class="spread">
            <small>执行流程 &nbsp; / &nbsp; {{ workflows[task.kind].name }}</small>
            <span role="status" class="tag" :class="{ok:task.phase==='done',wait:task.phase==='approval',bad:['blocked','rejected'].includes(task.phase)}">{{ labels[task.phase] }}</span>
          </div>
          <h2>{{ task.title }}</h2>
          <ol>
            <li v-for="(step,index) in workflows[task.kind].steps" :key="step"
              :class="{finished:task.progress>index,current:task.progress===index}">
              <b>{{ task.progress>index ? '✓' : '0'+(index+1) }}</b>
              <span>{{ step }}</span><small>{{ amount(costs[index]) }}</small>
            </li>
          </ol>
          <div v-if="task.progress>=3" class="draft">
            <h3>{{ task.phase==='done'?'交付记录':'待审核草稿' }}</h3>
            <div v-if="editing" class="stack">
              <textarea v-model="draft" aria-label="交付草稿" maxlength="1200" rows="4"></textarea>
              <div class="row">
                <button class="primary" :disabled="!draft.trim()" @click="save">保存草稿</button>
                <button class="secondary" @click="editing=false">取消</button>
              </div>
            </div>
            <template v-else>
              <p>{{ task.draft }}</p>
              <button v-if="['approval','rejected'].includes(task.phase)" class="revise"
                @click="draft=task.draft;editing=true">编辑草稿</button>
            </template>
          </div>
          <div class="spread actions">
            <div>
              <strong>{{ amount(spent(task)) }}</strong> / {{ amount(task.limit) }}
              <p class="note">累计费用 / 预算</p>
            </div>
            <small v-if="editing">保存后可继续审批</small>
            <button v-else-if="task.phase==='ready'" class="primary" @click="advance(task,'run')">执行下一步 →</button>
            <div v-else-if="task.phase==='approval'" class="row">
              <button class="secondary" @click="advance(task,'reject')">驳回</button>
              <button class="primary" @click="advance(task,'approve')">批准并模拟发送</button>
            </div>
            <button v-else-if="task.phase==='blocked'" class="primary" @click="advance(task,'fund')">追加预算 ¥0.50</button>
            <button v-else-if="task.phase==='rejected'" class="secondary" @click="advance(task,'retry')">重新提交审批</button>
            <span v-else class="tag ok">已模拟发送</span>
          </div>
          <small>按模板和本地规则生成草稿，不会发送真实消息或产生费用。</small>
        </section>
        <section class="panel">
          <h3>执行记录</h3>
          <div v-for="(item,index) in task.history.slice().reverse()" :key="index" class="entry">
            <small>{{ new Date(item.at).toLocaleTimeString('zh-CN', { hour12: false }) }}</small>
            <span>{{ item.detail }}</span><b>{{ item.cost ? amount(item.cost) : '—' }}</b>
          </div>
        </section>
      </template>
    </div>
  </div>
</template>

<style scoped>
.task-grid { display: grid; grid-template-columns: minmax(300px, 31%) minmax(0, 1fr); gap: 22px; }
#execution { scroll-margin-top: 130px; }
.options { display: flex; background: var(--canvas); padding: 4px; border-radius: 9px; }
.options button { flex: 1; padding: 8px 0; border-radius: 6px; font-size: 13px; }
.options [aria-pressed=true] { color: var(--blue); background: var(--surface); font-weight: 600; }
label { font-size: 14px; font-weight: 600; }
textarea { margin-top: 8px; font-weight: 400; line-height: 1.75; }
.history { max-height: 280px; overflow: auto; margin-top: 14px; }
.history button { display: grid; width: 100%; padding: 12px; text-align: left; gap: 5px; border-radius: 8px; }
.history strong { font-size: 14px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.history [aria-pressed=true] { background: var(--wash); color: var(--blue); }
ol { display: grid; grid-template-columns: repeat(4,1fr); list-style: none; padding: 10px 0; }
li { display: grid; justify-items: center; gap: 6px; position: relative; font-size: 14px; }
li b { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; background: var(--canvas); color: var(--muted); }
li:not(:last-child)::after { content: ''; position: absolute; top: 20px; left: calc(50% + 26px); width: calc(100% - 52px); height: 1px; background: var(--line); }
.finished b { background: var(--green-bg); color: var(--good); }
.current b { background: var(--blue); color: var(--surface); }
.current span { color: var(--blue); font-weight: 600; }
.draft { background: var(--canvas); border-radius: 10px; padding: 18px 22px; font-size: 14px; }
.revise { margin-top: 12px; color: var(--blue); }
.draft p { white-space: pre-wrap; margin-top: 8px; color: var(--muted); line-height: 1.85; }
.actions strong { font-size: 24px; }
.entry { display: grid; grid-template-columns: auto 1fr auto; align-items: baseline; gap: 16px; padding: 12px 0; border-bottom: 1px solid var(--line); font-size: 14px; }
.entry:last-child { border: none; padding-bottom: 0; }
h2, .draft { overflow-wrap: anywhere; }
@media(max-width:900px) {
  .task-grid { grid-template-columns: minmax(0, 1fr); }
  .history { max-height: 140px; }
}
@media(max-width:620px) {
  ol { grid-template-columns: 1fr; gap: 14px; }
  li { grid-template-columns: auto 1fr auto; align-items: center; justify-items: start; gap: 14px; }
  li:not(:last-child)::after { left: 20px; top: 43px; height: 9px; width: 1px; }
  .entry { gap: 9px; font-size: 13px; }
}
</style>
