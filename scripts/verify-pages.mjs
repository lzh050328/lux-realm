import { chromium } from 'playwright-core';
import { preview } from 'vite';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const remote = process.env.LUX_SITE;
const server = remote ? undefined : await preview({
  base: '/lux-realm/', build: {outDir:'release/pages'}, preview:{host:'127.0.0.1',port:4192,strictPort:true},
});
const base = remote || 'http://127.0.0.1:4192/lux-realm/';
const capture = process.argv.includes('--capture');
const browser = await chromium.launch({
  channel: 'chrome',
  ...(remote && process.env.HTTPS_PROXY ? {proxy:{server:process.env.HTTPS_PROXY}} : {}),
});
const errors = [];
async function page(width=1440) {
  const tab=await browser.newPage({viewport:{width,height:1000},reducedMotion:'reduce'});
  tab.setDefaultTimeout(12000);
  tab.on('pageerror',error=>errors.push(error.message));
  tab.on('response',response=>{if(response.status()>=400)errors.push(response.status()+' '+response.url())});
  return tab;
}
async function shot(tab,name) {
  if(capture && !remote) {
    await mkdir('docs',{recursive:true});
    await tab.screenshot({path:'docs/'+name+'.png',fullPage:false});
  }
}
try {
  const home=await page();
  await home.goto(base,{waitUntil:'networkidle'});
  await home.locator('.hero__art').evaluate(image=>image.decode());
  assert.equal(await home.locator('.hero__title').count(),0);
  assert.ok((await home.locator('h1').innerText()).includes('LUX Realm'));
  await shot(home,'home');
  for(const [app,path,tabs] of [['forge','agent/#/',3],['pulse','monitor/',2],['ops','admin/#/',1]]){
    await home.locator('[data-stage-app='+app+']').click();
    assert.equal(await home.locator('.subtab').count(),tabs);
    for(let index=0;index<tabs;index++){
      await home.locator('.subtab').nth(index).click();
      await home.locator('#stage-img').evaluate(image=>image.decode());
    }
    const entry=await home.locator('#launch-app').getAttribute('href');
    assert.ok(entry.includes(app==='forge'?'agent/#/workflows':path));
  }
  await home.locator('#open-lightbox').click();
  await home.locator('#lightbox[open]').waitFor();
  await home.keyboard.press('Escape');
  await home.locator('#theme-toggle').click();
  assert.equal(await home.locator('html').getAttribute('data-theme'),'dark');
  await home.locator('#theme-toggle').click();
  for(const width of [320,390,768,1440]){
    await home.setViewportSize({width,height:900});
    await home.waitForFunction(() => document.documentElement.scrollWidth <= innerWidth);
    assert.equal(await home.evaluate(()=>document.documentElement.scrollWidth),width);
  }
  await home.close();
  console.log('通过：玻璃鹿首页、六张原版实屏、全屏预览、主题和响应式布局');

  const agent=await page();
  await agent.goto(base+'agent/',{waitUntil:'networkidle'});
  await agent.locator('.preview__console').waitFor();
  await shot(agent,'agent');
  await agent.getByRole('link',{name:'对话',exact:true}).first().click();
  await agent.getByRole('textbox',{name:'输入消息'}).fill('设计工单分流工作流，先检索知识库，再根据置信度决定是否人工复核');
  await agent.getByRole('button',{name:'发送消息',exact:true}).click();
  const reply=agent.getByRole('article',{name:'知序回复，完成'});
  await reply.waitFor({timeout:24000});
  assert.equal(await reply.locator('.tool-call').count(),3);
  await reply.locator('.tool-call__toggle').first().click();
  await reply.locator('.tool-call__panel').first().waitFor();
  await reply.locator('pre.shiki').first().waitFor();
  await shot(agent,'tasks');
  await agent.getByRole('button',{name:'重新生成这条回复'}).click();
  await agent.locator('.msg__attempt').getByText('第 2 次生成').waitFor({timeout:24000});
  await agent.getByRole('article',{name:'知序回复，完成'}).waitFor({timeout:24000});
  await agent.reload();
  await agent.getByRole('article',{name:'知序回复，完成'}).waitFor();
  await agent.getByRole('link',{name:'工作流',exact:true}).first().click();
  await agent.locator('.wf-node').first().waitFor();
  assert.equal(await agent.locator('.wf-node').count(),7);
  await shot(agent,'workflow');
  await agent.getByRole('button',{name:'运行模拟',exact:true}).click();
  await agent.locator('.wf-node--success').nth(4).waitFor({timeout:24000});
  await agent.locator('.wf-node--skipped').nth(1).waitFor({timeout:12000});
  assert.equal(await agent.locator('.wf-node--skipped').count(),2);
  await agent.getByRole('button',{name:'切换到深色主题'}).click();
  assert.equal(await agent.locator('html').getAttribute('data-theme'),'dark');
  await agent.getByRole('button',{name:'切换到浅色主题'}).click();
  await agent.setViewportSize({width:390,height:844});
  await agent.getByRole('link',{name:'首页',exact:true}).first().click();
  await agent.waitForFunction(() => document.documentElement.scrollWidth <= innerWidth);
  assert.equal(await agent.evaluate(()=>document.documentElement.scrollWidth),390);
  await agent.close();
  console.log('通过：原知序界面、流式回答、工具调用、代码高亮、重新生成、会话恢复和七节点画布');

  const monitor=await page();
  await monitor.goto(base+'monitor/',{waitUntil:'networkidle'});
  await monitor.locator('.table__row').first().waitFor();
  await shot(monitor,'monitor');
  await monitor.getByRole('button',{name:'暂停实时流',exact:true}).click();
  await monitor.getByRole('button',{name:'恢复实时流',exact:true}).first().waitFor();
  await monitor.getByRole('button',{name:'切换深色主题'}).click();
  assert.equal(await monitor.locator('html').getAttribute('data-theme'),'dark');
  await monitor.getByRole('button',{name:'切换浅色主题'}).click();
  await monitor.setViewportSize({width:390,height:844});
  await monitor.waitForFunction(() => document.documentElement.scrollWidth <= innerWidth);
  assert.equal(await monitor.evaluate(()=>document.documentElement.scrollWidth),390);
  await monitor.close();
  console.log('通过：原天枢大屏、实时事件流、暂停恢复、主题和手机布局');

  const admin=await page();
  await admin.goto(base+'admin/',{waitUntil:'networkidle'});
  await admin.locator('.kpi-card').first().waitFor();
  await shot(admin,'orders');
  await admin.getByRole('link',{name:/^订单/}).first().click();
  await admin.getByRole('grid').waitFor();
  await admin.locator('.orders-row').first().waitFor();
  await admin.reload();
  await admin.getByRole('grid').waitFor();
  await admin.getByRole('link',{name:/^审批/}).first().click();
  await admin.getByRole('heading',{level:1}).filter({hasText:'审批'}).waitFor();
  await admin.getByRole('link',{name:'仪表盘',exact:true}).first().click();
  await admin.locator('.kpi-card').first().waitFor();
  await admin.setViewportSize({width:390,height:844});
  await admin.waitForFunction(() => document.documentElement.scrollWidth <= innerWidth);
  assert.equal(await admin.evaluate(()=>document.documentElement.scrollWidth),390);
  await admin.close();
  console.log('通过：原云台仪表盘、十万行订单、审批、路由刷新和手机布局');
  assert.deepEqual(errors,[]);
  console.log('所有发布检查通过');
} finally {await browser.close();await server?.close();}
