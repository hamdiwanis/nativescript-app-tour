import { defineConfig } from 'vitepress'

const repo = 'https://github.com/hamdiwanis/nativescript-app-tour'

export default defineConfig({
  title: 'nativescript-app-tour',
  description: 'Spotlight tours for NativeScript apps on Android and iOS, with no native dependencies.',
  base: '/nativescript-app-tour/',
  lang: 'en-US',
  cleanUrls: true,
  lastUpdated: true,
  srcExclude: ['README.md', 'REVIEW.md'],
  head: [
    ['link', { rel: 'icon', type: 'image/png', href: '/nativescript-app-tour/logo.png' }],
    ['meta', { name: 'theme-color', content: '#2a8f00' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:title', content: 'nativescript-app-tour: spotlight tours for NativeScript' }],
    ['meta', { property: 'og:description', content: 'Point at any view, explain it, move on. Android and iOS, no native dependencies.' }],
  ],
  markdown: {
    theme: { light: 'github-light', dark: 'github-dark' },
  },
  themeConfig: {
    logo: '/logo.png',
    nav: [
      { text: 'Guide', link: '/getting-started', activeMatch: '^/(getting-started|guide/)' },
      { text: 'Reference', link: '/reference/app-tour', activeMatch: '^/reference/' },
      {
        text: 'v5.0.0',
        items: [
          { text: 'Changelog', link: '/project/changelog' },
          { text: 'Upgrading from 4.x', link: '/project/migration' },
          { text: 'npm', link: 'https://www.npmjs.com/package/nativescript-app-tour' },
        ],
      },
    ],
    sidebar: [
      {
        text: 'Getting started',
        items: [
          { text: 'Getting started', link: '/getting-started' },
          { text: 'Angular, Vue and others', link: '/guide/frameworks' },
        ],
      },
      {
        text: 'Guide',
        items: [
          { text: 'Targets', link: '/guide/targets' },
          { text: 'Buttons and translations', link: '/guide/buttons' },
          { text: 'Styling', link: '/guide/styling' },
          { text: 'Tours across pages', link: '/guide/across-pages' },
          { text: 'Show once', link: '/guide/show-once' },
          { text: 'Events and results', link: '/guide/events' },
          { text: 'Accessibility and RTL', link: '/guide/accessibility' },
        ],
      },
      {
        text: 'Reference',
        items: [
          { text: 'AppTour', link: '/reference/app-tour' },
          { text: 'Stop options', link: '/reference/stop-options' },
          { text: 'Tour options', link: '/reference/tour-options' },
        ],
      },
      {
        text: 'Project',
        items: [
          { text: 'Upgrading from 4.x', link: '/project/migration' },
          { text: 'Contributing', link: '/project/contributing' },
          { text: 'Security', link: '/project/security' },
          { text: 'Changelog', link: '/project/changelog' },
        ],
      },
    ],
    outline: { level: [2, 3], label: 'On this page' },
    search: { provider: 'local' },
    socialLinks: [
      { icon: 'github', link: repo },
      { icon: 'npm', link: 'https://www.npmjs.com/package/nativescript-app-tour' },
    ],
    editLink: {
      pattern: `${repo}/edit/master/docs/:path`,
      text: 'Edit this page on GitHub',
    },
    footer: {
      message: 'Released under the Apache License 2.0.',
      copyright: 'Copyright © 2017-2026 Hamdi Wanis',
    },
  },
})
