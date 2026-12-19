// 知序 · AI 任务协作平台 — Nuxt 4 SSR application.
// Runtime LLM switch: `NUXT_LLM_PROVIDER=mock` (default, deterministic, no network)
// or `NUXT_LLM_PROVIDER=openai-compatible` (+ NUXT_LLM_API_BASE / NUXT_LLM_MODEL / NUXT_LLM_API_KEY).
const pages = process.env.LUX_PAGES === '1';

export default defineNuxtConfig({
  ssr: !pages,
  router: { options: { hashMode: pages } },
  nitro: pages ? { prerender: { crawlLinks: false, routes: ['/'], ignore: ['/api/', '/sitemap.xml', '/robots.txt'] } } : {},
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  modules: ['@pinia/nuxt', '@nuxtjs/sitemap', '@nuxtjs/robots', 'nuxt-schema-org'],
  css: [
    '@showcase/tokens/tokens.css',
    '@showcase/ui-vue/style.css',
    '~/assets/css/flow.css',
    '~/assets/css/app.css',
  ],
  site: {
    url: 'https://forge-agent.showcase.example',
    name: '知序 · AI 任务协作平台',
    description:
      '知序 · AI 任务协作平台演示，支持流式对话、查看工具调用记录和编排工作流。',
    defaultLocale: 'zh-CN',
  },
  schemaOrg: {
    identity: {
      type: 'Organization',
      name: 'LUX Realm',
      url: 'https://forge-agent.showcase.example',
    },
  },
  robots: {
    robotsTxt: !pages,
    allow: ['/'],
    disallow: ['/api/'],
    sitemap: '/sitemap.xml',
  },
  runtimeConfig: {
    // Server-only values. Override with NUXT_LLM_PROVIDER, NUXT_LLM_API_BASE,
    // NUXT_LLM_MODEL, NUXT_LLM_API_KEY and NUXT_MOCK_SPEED at runtime.
    public: { staticDemo: pages },
    llmProvider: 'mock',
    llmApiBase: '',
    llmModel: '',
    llmApiKey: '',
    mockSpeed: 1,
  },
  app: {
    baseURL: pages ? '/lux-realm/agent/' : '/',
    pageTransition: { name: 'page', mode: 'out-in' },
    head: {
      htmlAttrs: { lang: 'zh-CN', 'data-theme': 'light' },
      title: '知序 · AI 任务协作平台',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'color-scheme', content: 'light dark' },
        { name: 'theme-color', content: '#f5f5f7' },
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: pages ? '/lux-realm/agent/favicon.svg' : '/favicon.svg' }],
      script: [
        {
          key: 'forge-theme',
          tagPriority: 'critical',
          // Applies the persisted theme before first paint to avoid a flash.
          innerHTML:
            "(function(){try{var t=localStorage.getItem('forge.theme');if(t==='light'||t==='dark'){document.documentElement.setAttribute('data-theme',t)}}catch(e){}})();",
        },
      ],
    },
  },
});
