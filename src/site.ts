export const repository = 'https://github.com/lzh050328/lux-realm'
export const pages = {
  home: { name: '作品集', category: 'LUX Realm' },
  tasks: { name: '知序', category: 'AI 任务协作平台' },
  monitor: { name: '天枢', category: '实时数据指挥舱' },
  orders: { name: '云台', category: '运营管理中心' },
}
export type Route = keyof typeof pages
export const modules = ['tasks', 'monitor', 'orders'] as const

export function routeFromHash(): Route {
  const path = location.hash.slice(1)
  return Object.hasOwn(pages, path) ? path as Route : 'home'
}
