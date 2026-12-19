/**
 * Portfolio Gateway interactive runtime:
 * 1) Native 60fps 3D perspective orbit canvas (zero external CDN dependency)
 * 2) Live DTCG skin switcher (4 palettes, persisted)
 * 3) Spatial showcase stage with per-app sub-views + fullscreen Lightbox
 * 4) 3D tilt + pointer spotlight cards & command copy buttons
 */

const SKIN_KEY = 'showcase.portfolio.skin';
const root = document.documentElement;

const SKINS = {
  aurora: { theme: 'light', accent: 'aurora', primary: '#2563eb', secondary: '#06b6d4' },
  obsidian: { theme: 'dark', accent: 'obsidian', primary: '#38bdf8', secondary: '#818cf8' },
  forge: { theme: 'dark', accent: 'forge', primary: '#ff6b2c', secondary: '#22d3ee' },
  pulse: { theme: 'dark', accent: 'pulse', primary: '#00d2f0', secondary: '#10b981' },
};

const themeToggle = document.getElementById('theme-toggle');
themeToggle.addEventListener('click', () => applySkin(root.dataset.theme === 'light' ? 'obsidian' : 'aurora'));

const STAGE_CATALOG = {
  forge: {
    name: '知序', port: 3000,
    cmd: 'pnpm --dir showcase run dev:agent',
    views: [
      {
        label: '首页',
        src: './assets/agent-landing.png',
        title: '知序 · AI 任务协作平台',
        desc: '拖动模型旋转视角，选择演示场景，查看一次对话如何从请求走到输出。',
      },
      {
        label: '流式对话',
        src: './assets/agent-chat.png',
        title: '知序 · 流式对话',
        desc: '查看逐步生成的回答，展开工具记录，了解每一步的参数、结果和耗时。',
      },
      {
        label: '工作流',
        src: './assets/agent-workflows.png',
        title: '知序 · 工作流编排',
        desc: '连接节点并运行工作流，对照执行结果检查条件分支。',
      },
    ],
  },
  pulse: {
    name: '天枢', port: 5174,
    cmd: 'pnpm --dir showcase run dev:console',
    views: [
      {
        label: '实时概览',
        src: './assets/console-live.png',
        title: '天枢 · 3D 边缘拓扑球体与实时数据',
        desc: 'WebGL 3D 多区节点球体实时发射脉冲弧线，点选区域直接联动筛选全局图表、虚拟列表与告警流。',
      },
      {
        label: '监控大屏',
        src: './assets/console-wall.png',
        title: '天枢 · 监控大屏',
        desc: '在 2560 × 1440 的宽屏视图中并排查看关键指标、趋势和告警。',
      },
    ],
  },
  ops: {
    name: '云台', port: 5173,
    cmd: 'pnpm --dir showcase run dev:admin',
    views: [
      {
        label: '运营概览',
        src: './assets/admin-dashboard.png',
        title: '云台 · 运营概览',
        desc: '3D 磁吸倾斜指标卡 + 动态 ECharts 图表，配合 10 万行虚拟滚动表、Schema 审批表单与按钮级 RBAC。',
      },
    ],
  },
};

/* ---------- 1. Live Skin Switcher ---------- */

function applySkin(key) {
  const skin = SKINS[key] ?? SKINS.aurora;
  root.dataset.theme = skin.theme;
  themeToggle.setAttribute('aria-label', skin.theme === 'light' ? '切换深色外观' : '切换浅色外观');
  root.dataset.accent = skin.accent;

  document.querySelectorAll('[data-set-skin]').forEach((btn) => {
    const active = btn.getAttribute('data-set-skin') === skin.accent;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  try {
    localStorage.setItem(SKIN_KEY, skin.accent);
  } catch (error) {
    console.debug('[portfolio] skin persistence skipped', error);
  }
}

try {
  const saved = localStorage.getItem(SKIN_KEY);
  applySkin(saved && saved in SKINS ? saved : 'aurora');
} catch (error) {
  console.debug('[portfolio] reading stored skin skipped', error);
  applySkin('aurora');
}

document.querySelectorAll('[data-set-skin]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.getAttribute('data-set-skin');
    if (target) applySkin(target);
  });
});

/* ---------- 2. Spatial Showcase Stage + Lightbox ---------- */

const stageImg = document.getElementById('stage-img');
const stageTitle = document.getElementById('stage-caption-title');
const stageDesc = document.getElementById('stage-caption-desc');
const stageCmd = document.getElementById('stage-cmd');
const subtabsHost = document.getElementById('stage-subtabs');
const stageFrame = document.getElementById('stage-frame');
const openLightboxBtn = document.getElementById('open-lightbox');
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxTitle = document.getElementById('lightbox-title');
const closeLightboxBtn = document.getElementById('close-lightbox');

function openLightbox(src, title) {
  if (!lightbox || !lightboxImg || !lightboxTitle) return;
  lightboxImg.src = src;
  lightboxImg.alt = title;
  lightboxTitle.textContent = title;
  if (typeof lightbox.showModal === 'function') {
    lightbox.showModal();
  }
}

function renderStage(appKey, viewIndex = 0) {
  const entry = STAGE_CATALOG[appKey] ?? STAGE_CATALOG.forge;
  const viewIdx = Math.min(viewIndex, entry.views.length - 1);
  const view = entry.views[viewIdx] ?? entry.views[0];

  document.querySelectorAll('[data-stage-app]').forEach((tab) => {
    const active = tab.getAttribute('data-stage-app') === appKey;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-pressed', String(active));
  });

  document.querySelectorAll('[data-focus-app]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.getAttribute('data-focus-app') === appKey);
  });

  if (subtabsHost) {
    subtabsHost.innerHTML = '';
    entry.views.forEach((v, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `subtab ${idx === viewIdx ? 'is-active' : ''}`;
      btn.textContent = v.label;
      btn.setAttribute('aria-pressed', String(idx === viewIdx));
      btn.addEventListener('click', () => renderStage(appKey, idx));
      subtabsHost.appendChild(btn);
    });
  }

  if (stageImg) {
    stageImg.src = view.src;
    stageImg.alt = view.title;
  }
  if (stageTitle) stageTitle.textContent = view.title;
  if (stageDesc) stageDesc.textContent = view.desc;
  if (stageCmd) stageCmd.textContent = entry.cmd;

  // 仅在本机预览提供开发服务入口，静态托管时保留运行说明。
  const launch = document.getElementById('launch-app');
  if (launch && ['127.0.0.1', 'localhost'].includes(location.hostname) && location.port === '4170') {
    const target = new URL('/', location.origin);
    target.port = String(entry.port);
    if (appKey === 'forge') target.pathname = ['/', '/chat', '/workflows'][viewIdx];
    launch.href = target.href;
    launch.target = '_blank';
    launch.rel = 'noopener';
    launch.textContent = '打开' + entry.name + ' ↗';
  } else if (launch) {
    const target = { forge: './agent/#' + ['/', '/chat', '/workflows'][viewIdx], pulse: './monitor/', ops: './admin/#/' }[appKey];
    launch.href = target;
    launch.textContent = '打开' + entry.name + ' ↗';
  }
}

document.querySelectorAll('[data-stage-app]').forEach((tab) => {
  tab.addEventListener('click', () => {
    const app = tab.getAttribute('data-stage-app');
    if (app) renderStage(app, 0);
  });
});

stageFrame?.addEventListener('click', () => {
  if (stageImg && stageTitle) {
    openLightbox(stageImg.src, stageTitle.textContent || '实屏预览');
  }
});

openLightboxBtn?.addEventListener('click', () => {
  if (stageImg && stageTitle) {
    openLightbox(stageImg.src, stageTitle.textContent || '实屏预览');
  }
});

document.querySelectorAll('[data-lightbox]').forEach((el) => {
  el.addEventListener('click', () => {
    const src = el.getAttribute('data-lightbox');
    const title = el.getAttribute('data-lightbox-title') || '实屏预览';
    if (src) openLightbox(src, title);
  });
});

closeLightboxBtn?.addEventListener('click', () => lightbox?.close());
lightbox?.addEventListener('click', (event) => {
  if (event.target === lightbox) lightbox.close();
});

renderStage('forge', 0);

/* ---------- 3. 3D Tilt Spotlight Cards ---------- */

document.querySelectorAll('[data-tilt]').forEach((card) => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rx = (y / rect.height - 0.5) * -7;
    const ry = (x / rect.width - 0.5) * 7;
    card.style.setProperty('--mx', `${x}px`);
    card.style.setProperty('--my', `${y}px`);
    card.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
    card.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
  });
  card.addEventListener('mouseleave', () => {
    card.style.setProperty('--rx', '0deg');
    card.style.setProperty('--ry', '0deg');
  });
});

/* ---------- 4. Copy Buttons ---------- */

document.querySelectorAll('[data-copy]').forEach((button) => {
  button.addEventListener('click', async () => {
    const command = button.getAttribute('data-copy');
    if (!command) return;
    const original = button.textContent;
    try {
      await navigator.clipboard.writeText(command);
      button.textContent = '已复制 ✓';
    } catch (error) {
      console.debug('[portfolio] clipboard write unavailable', error);
      button.textContent = '请手动复制';
    }
    window.setTimeout(() => {
      button.textContent = original;
    }, 1600);
  });
});

/* ---------- 5. Native 60fps 3D Architecture Orbit Engine ---------- */

const orbitCard = document.getElementById('orbit-card');
const orbitCanvas = document.getElementById('orbit-canvas');

if (orbitCard && orbitCanvas instanceof HTMLCanvasElement) {
  const ctx = orbitCanvas.getContext('2d');
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  const nodes = [
    { key: 'forge', label: '知序 · AI', color: '#ff6b2c', radius: 132, tiltX: 0.52, tiltZ: 0.28, speed: 0.65, phase: 0.3 },
    { key: 'pulse', label: '天枢 · Data', color: '#00d2f0', radius: 162, tiltX: -0.44, tiltZ: 0.62, speed: -0.52, phase: 2.4 },
    { key: 'ops', label: '云台 · Admin', color: '#10b981', radius: 112, tiltX: 0.78, tiltZ: -0.42, speed: 0.78, phase: 4.5 },
  ];

  let rotY = 0.45;
  let rotX = 0.25;
  let pointerX = 0;
  let pointerY = 0;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let focusedKey = 'forge';

  document.querySelectorAll('[data-focus-app]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const app = btn.getAttribute('data-focus-app');
      if (!app) return;
      focusedKey = app;
      renderStage(app, 0);
    });
  });

  orbitCanvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    orbitCard.classList.add('is-dragging');
    lastX = e.clientX;
    lastY = e.clientY;
    orbitCanvas.setPointerCapture?.(e.pointerId);
  });

  window.addEventListener('pointermove', (e) => {
    const rect = orbitCard.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    }
    if (dragging) {
      rotY += (e.clientX - lastX) * 0.008;
      rotX = Math.max(-0.8, Math.min(0.8, rotX + (e.clientY - lastY) * 0.006));
      lastX = e.clientX;
      lastY = e.clientY;
    }
  }, { passive: true });

  window.addEventListener('pointerup', () => {
    dragging = false;
    orbitCard.classList.remove('is-dragging');
  });

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(orbitCard.clientWidth, 300);
    const h = Math.max(orbitCard.clientHeight, 300);
    orbitCanvas.width = Math.round(w * dpr);
    orbitCanvas.height = Math.round(h * dpr);
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  new ResizeObserver(resize).observe(orbitCard);

  // Project 3D point with global yaw/pitch
  function project(x, y, z, cx, cy, yaw, pitch) {
    const cyaw = Math.cos(yaw);
    const syaw = Math.sin(yaw);
    const x1 = x * cyaw - z * syaw;
    const z1 = x * syaw + z * cyaw;

    const cpitch = Math.cos(pitch);
    const spitch = Math.sin(pitch);
    const y2 = y * cpitch - z1 * spitch;
    const z2 = y * spitch + z1 * cpitch;

    const fov = 520;
    const depth = Math.max(fov + z2 + 120, 1);
    const scale = fov / depth;
    return { x: cx + x1 * scale, y: cy + y2 * scale, z: z2, scale };
  }

  // Octahedron wireframe vertices & edges for central DTCG prism
  const octVerts = [
    [0, -48, 0], [48, 0, 0], [0, 0, 48], [-48, 0, 0], [0, 0, -48], [0, 48, 0],
  ];
  const octEdges = [
    [0, 1], [0, 2], [0, 3], [0, 4],
    [5, 1], [5, 2], [5, 3], [5, 4],
    [1, 2], [2, 3], [3, 4], [4, 1],
  ];

  // Ambient 3D starfield
  const stars = Array.from({ length: 64 }, (_, i) => {
    const a = i * 2.39996;
    const r = 80 + (i % 13) * 14;
    return {
      x: Math.cos(a) * r,
      y: ((i % 9) - 4) * 26,
      z: Math.sin(a) * r,
    };
  });

  const start = performance.now();
  function draw(now) {
    if (!ctx) return;
    const t = (now - start) * 0.001;
    const w = orbitCard.clientWidth || 500;
    const h = orbitCard.clientHeight || 420;
    const cx = w / 2;
    const cy = h / 2 - 6;

    ctx.clearRect(0, 0, w, h);

    if (!dragging && !reducedMotion) {
      rotY += 0.0042;
    }
    const yaw = rotY + pointerX * 0.25;
    const pitch = rotX + pointerY * 0.18;
    const skin = SKINS[root.dataset.accent || 'aurora'] ?? SKINS.aurora;

    // 1. Starfield
    stars.forEach((s) => {
      const p = project(s.x, s.y, s.z, cx, cy, yaw * 0.65, pitch * 0.65);
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(1, 1.8 * p.scale), 0, Math.PI * 2);
      ctx.fillStyle = `${skin.primary}55`;
      ctx.fill();
    });

    // 2. Orbital rings & satellites
    const satellites = [];
    nodes.forEach((n) => {
      const isFocused = n.key === focusedKey;
      const steps = 64;
      ctx.beginPath();
      for (let i = 0; i <= steps; i += 1) {
        const a = (i / Math.max(steps, 1)) * Math.PI * 2;
        const rx = Math.cos(a) * n.radius;
        const ry = Math.sin(a) * n.radius * Math.sin(n.tiltX);
        const rz = Math.sin(a) * n.radius * Math.cos(n.tiltX);
        const cz = Math.cos(n.tiltZ);
        const sz = Math.sin(n.tiltZ);
        const x = rx * cz - ry * sz;
        const y = rx * sz + ry * cz;
        const p = project(x, y, rz, cx, cy, yaw, pitch);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = isFocused ? `${n.color}cc` : `${n.color}44`;
      ctx.lineWidth = isFocused ? 2.2 : 1.2;
      ctx.stroke();

      // Satellite position
      const angle = n.phase + t * n.speed;
      const rx = Math.cos(angle) * n.radius;
      const ry = Math.sin(angle) * n.radius * Math.sin(n.tiltX);
      const rz = Math.sin(angle) * n.radius * Math.cos(n.tiltX);
      const cz = Math.cos(n.tiltZ);
      const sz = Math.sin(n.tiltZ);
      const sx = rx * cz - ry * sz;
      const sy = rx * sz + ry * cz;
      satellites.push({
        ...n,
        isFocused,
        p: project(sx, sy, rz, cx, cy, yaw, pitch),
      });
    });

    // 3. Central glowing DTCG octahedron prism
    const centerGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 88);
    centerGlow.addColorStop(0, `${skin.primary}66`);
    centerGlow.addColorStop(0.55, `${skin.secondary}26`);
    centerGlow.addColorStop(1, 'transparent');
    ctx.fillStyle = centerGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, 88, 0, Math.PI * 2);
    ctx.fill();

    const projectedVerts = octVerts.map(([vx, vy, vz]) => project(vx, vy, vz, cx, cy, yaw * 1.45, pitch + 0.35));
    ctx.strokeStyle = skin.primary;
    ctx.lineWidth = 1.6;
    octEdges.forEach(([a, b]) => {
      const pa = projectedVerts[a];
      const pb = projectedVerts[b];
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.stroke();
    });

    // 4. Satellites sorted back-to-front with energy beams to core
    satellites.sort((a, b) => b.p.z - a.p.z);
    satellites.forEach((sat) => {
      const { p, color, label, isFocused } = sat;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(p.x, p.y);
      ctx.strokeStyle = isFocused ? `${color}88` : `${color}28`;
      ctx.lineWidth = isFocused ? 1.6 : 0.9;
      ctx.stroke();

      const r = (isFocused ? 11.5 : 8) * p.scale;
      const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, r * 2.4);
      g.addColorStop(0, color);
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r * 2.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();

      ctx.font = `700 ${Math.round(11 * Math.max(0.88, p.scale))}px ui-monospace, monospace`;
      ctx.fillStyle = isFocused ? color : `${color}cc`;
      ctx.fillText(label, p.x + r + 8, p.y + 4);
    });

    if (!reducedMotion) {
      requestAnimationFrame(draw);
    }
  }

  requestAnimationFrame(draw);
}
