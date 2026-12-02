export default defineNuxtConfig({
  compatibilityDate: '2026-12-02',
  telemetry: false,
  ssr: false,
  srcDir: '.',
  dir: {
    public: 'static'
  },
  app: {
    head: {
      title: 'minesweeper',
      htmlAttrs: { lang: 'pt-br' },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Réplica do jogo campo minado' }
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }
      ]
    }
  },
  css: [
    '~/assets/style/main.scss'
  ],
  modules: [
    '@vite-pwa/nuxt',
    '@nuxt/eslint'
  ],
  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'minesweeper',
      short_name: 'minesweeper',
      description: 'Réplica do jogo campo minado',
      lang: 'pt-br'
    }
  }
})
