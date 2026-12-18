export const services = ['接入网关', '订单服务', '库存中心', '支付服务', '消息队列']
export const windowSize = 90
export type Metric = 'rate' | 'delay' | 'errors'

export function snapshot(second: number, service: number) {
  // 以时间和服务为种子，相同采样时刻在图表、明细与回放中保持一致。
  const phase = second + service * 17
  const wave = Math.sin(phase / 7) * 0.6 + Math.cos(phase / 2.8) * 0.4
  const noise = Math.sin(phase * 3.21) * Math.cos(phase * 2.7)
  const spike = (phase % 53) < 5
  return {
    second,
    rate: Math.round(860 - service * 140 + 110 * wave + 35 * noise),
    delay: Math.round(78 + service * 20 + wave * 37 + noise * 13 + (spike ? 230 : 0)),
    errors: Math.round(18 + 8 * wave + 7 * noise + (spike ? 135 : 0)) / 100,
  }
}

export function samples(end: number, service: number) {
  return Array.from({ length: windowSize }, (_, index) => snapshot(end - windowSize + index + 1, service))
}

export function graphPath(values: number[], ceiling: number) {
  return values.map((value, index) => {
    const position = 800 * index / (values.length - 1)
    const height = 240 * (1 - value / ceiling)
    return (index ? 'L' : 'M') + position.toFixed(2) + ' ' + height.toFixed(2)
  }).join(' ')
}
