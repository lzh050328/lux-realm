import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const output = path.resolve(root, process.env.PAGES_OUTPUT || 'release/pages');
if (!output.startsWith(root + path.sep)) throw new Error('发布目录必须位于项目内');
const workspace = path.join(root, 'showcase');
const env = { ...process.env, LUX_PAGES: '1', VITE_LUX_STATIC: '1' };

function run(args) {
  const result = spawnSync('pnpm', args, {
    cwd: workspace, env, shell: process.platform === 'win32', stdio: 'inherit',
  });
  if (result.status !== 0) throw new Error('构建失败 ' + args.join(' '));
}
await mkdir(output, { recursive: true });
run(['run', 'build:packages']);
for (const [app, name] of [['admin-vue','admin'], ['console-react','monitor']]) {
  run(['--filter', '@showcase/' + app, 'exec', 'vite', 'build', '--base', '/lux-realm/' + name + '/',
    '--outDir', path.join(output,name)]);
}
run(['--filter', '@showcase/agent-nuxt', 'generate']);
await cp(path.join(workspace,'apps/agent-nuxt/.output/public'), path.join(output,'agent'), { recursive:true });
await cp(path.join(workspace,'portfolio/assets'), path.join(output,'assets'), { recursive:true });
for (const file of ['main.js','styles.css']) {
  await cp(path.join(workspace,'portfolio',file), path.join(output,file));
}
let html = await readFile(path.join(workspace,'portfolio/index.html'),'utf8');
const redirect = '<script>const route={tasks:"./agent/#/chat",monitor:"./monitor/",orders:"./admin/#/orders"};if(route[location.hash.slice(1)])location.replace(route[location.hash.slice(1)]);</script>';
html = html.replace('<head>', '<head>' + redirect);
await writeFile(path.join(output,'index.html'), html);
await writeFile(path.join(output,'.nojekyll'),'');
await writeFile(path.join(output,'apps.html'), '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>鹿境应用入口</title><script>const route={tasks:"./agent/#/chat",monitor:"./monitor/",orders:"./admin/#/orders"};location.replace(route[location.hash.slice(1)]||"./");</script></html>');
console.log('静态发布目录', output);
