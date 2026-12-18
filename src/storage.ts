import { ref, watch, type Ref } from 'vue'

/** 仅保存演示记录。浏览器禁用本地存储时，页面仍可在内存中运行。 */
export function useLocal<T>(key: string, initial: T) {
  const data = ref(initial) as Ref<T>
  const warning = ref('')
  try {
    const saved = localStorage.getItem(key)
    if (saved) {
      const parsed: unknown = JSON.parse(saved)
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) !== Array.isArray(initial)) {
        throw new TypeError('记录格式不匹配')
      }
      data.value = parsed as T
    }
  } catch {
    warning.value = '本地记录无法读取，已加载示例。'
  }
  watch(data, value => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      warning.value = '当前浏览器无法保存记录，刷新后本次更改会丢失。'
    }
  }, { deep: true })
  return { data, warning }
}
