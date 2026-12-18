import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const capture = process.argv.includes('--capture')
const errors = []
const server = await preview({ preview: { port: 4181, host: '127.0.0.1', strictPort: true } })
const address = server.resolvedUrls.local[0]
let browser

async function visit(width) {
  const page = await browser.newPage({
    viewport: { width, height: 980 },
    reducedMotion: 'reduce',
  })
  page.setDefaultTimeout(8000)
  page.on('pageerror', error => errors.push(error.message))
  page.on('response', response => {
    if (response.status() >= 400) errors.push(response.url())
  })
  await page.goto(address)
  await page.locator('#stage-img').evaluate(image => image.decode())
  await page.waitForFunction(() => {
    const canvas = document.querySelector('#orbit-canvas')
    return canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data.some(value=>value!==0)
  })
  return page
}

async function screenshot(page, name) {
  if (!capture || (process.argv.includes('--home-only') && name !== 'home')) return
  await mkdir('docs', { recursive: true })
  await page.screenshot({ path: 'docs/' + name + '.png', fullPage: name !== 'home' })
}

async function desktop() {
  const page = await visit(1440)
  const button = name => page.getByRole('button', { name, exact: true })
  const go = name => page.getByRole('navigation').getByRole('link', { name }).click()
  const links = await page.locator('a[target="_blank"]').evaluateAll(items => items.map(item => item.href))
  assert.equal(links.filter(link => link === 'https://github.com/lzh050328/lux-realm').length, 2)
  assert.ok(links.includes('https://github.com/qlheric/frontend-showcase'))
  await screenshot(page, 'home')
  const canvas = page.locator('#orbit-canvas')
  const bounds = await canvas.boundingBox()
  const before = await canvas.evaluate(item=>item.toDataURL())
  await page.mouse.move(bounds.x+100, bounds.y+100)
  await page.mouse.down()
  await page.mouse.move(bounds.x+180, bounds.y+160, {steps:5})
  await page.mouse.up()
  await page.waitForFunction(original=>document.querySelector('#orbit-canvas').toDataURL() !== original,before)
  for (const skin of ['forge','pulse','obsidian','aurora']) {
    await page.locator('.accent-pill[data-set-skin='+skin+']').click()
    assert.equal(await page.locator('html').getAttribute('data-accent'),skin)
  }
  for (const [app,route,views] of [['pulse','monitor',2],['ops','orders',1],['forge','tasks',3]]) {
    await page.locator('[data-focus-app='+app+']').click()
    assert.equal(await page.locator('#stage-cmd').getAttribute('href'),'./apps.html#'+route)
    assert.equal(await page.locator('.subtab').count(),views)
    for (let index=0; index<views; index++) {
      await page.locator('.subtab').nth(index).click()
      await page.locator('#stage-img').evaluate(image=>image.decode())
    }
  }
  await page.locator('#open-lightbox').click()
  await page.locator('#lightbox[open]').waitFor()
  await page.keyboard.press('Escape')
  await page.locator('#stage-cmd').click()
  console.log('通过：星环拖动、四套主题、六张实屏、灯箱和应用入口')
  await button('切换深色').click()
  await page.reload()
  await button('切换浅色').click()
  await button('驳回').waitFor()
  await screenshot(page, 'tasks')
  await button('驳回').click()
  await button('编辑草稿').click()
  await page.getByLabel('交付草稿').fill('已修订的周报')
  await button('保存草稿').click()
  await button('重新提交审批').click()
  await button('批准并模拟发送').click()
  await page.reload()
  await page.getByText('已模拟发送', {exact:true}).waitFor()
  await page.getByText('已修订的周报').waitFor()
  await button('自定义任务').click()
  await page.locator('textarea').fill('核对本周客户反馈')
  await page.getByLabel('执行预算').selectOption('30')
  await button('创建并拆分').click()
  for (let i=0; i<3; i++) await button('执行下一步 →').click()
  await button('追加预算 ¥0.50').click()
  await button('执行下一步 →').click()
  await button('批准并模拟发送').click()
  await page.getByText('¥0.56',{exact:true}).waitFor()
  console.log('通过：仓库链接、外观持久化、审批驳回、恢复、追加预算与模拟交付')

  await go('天枢')
  await button('暂停采样').click()
  await page.getByLabel('监控服务').selectOption('2')
  await page.locator('.event').first().click()
  await page.getByText('响应延迟趋势').waitFor()
  const slider = page.getByRole('slider')
  await slider.press('Home')
  assert.equal(await slider.inputValue(),'0')
  await button('返回实时').click()
  assert.equal(await slider.inputValue(),'89')
  await screenshot(page, 'monitor')
  console.log('通过：服务筛选、告警联动、时间轴和实时恢复')

  await go('云台')
  await page.locator('tbody').waitFor()
  await screenshot(page, 'orders')
  await button('下一页').click()
  assert.equal(await page.locator('tbody td').first().innerText(), 'LX8600010')
  const search = page.getByLabel('搜索订单')
  await search.fill('LX8600000')
  await button('详情 ›').click()
  await button('申请退款').click()
  await button('返回列表').click()
  await page.getByLabel('当前角色').selectOption({label:'访客'})
  await button('详情 ›').click()
  assert.equal(await button('同意退款').count(),0)
  await page.keyboard.press('Escape')
  await page.getByLabel('当前角色').selectOption({label:'审核员'})
  await button('详情 ›').click()
  await button('同意退款').click()
  await button('返回列表').click()
  await page.reload()
  await page.locator('tbody tr').first().getByText('已退款').waitFor()
  await search.fill('空订单测试')
  await page.locator('.empty').waitFor()
  await button('重置').click()
  assert.equal(await page.locator('tbody tr').count(),10)
  await page.close()
  console.log('通过：翻页、搜索、退款申请、审核隔离、结果持久化与空状态')
}

async function layouts(width) {
  const page = await visit(width)
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
  for (const [name, selector] of [['tasks','#execution'],['monitor','.boards'],['orders','tbody']]) {
    await page.goto(address + '#' + name)
    await page.locator(selector).waitFor()
    const actual = await page.evaluate(() => document.documentElement.scrollWidth)
    assert.equal(actual,width, name + ' 水平溢出')
  }
  await page.close()
  console.log('通过：' + width + 'px 下四个页面布局')
}

try {
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
  await desktop()
  for (const width of [320,390,768,1024]) await layouts(width)
  assert.deepEqual(errors, [])
} finally {
  await browser?.close()
  await server.close()
}
