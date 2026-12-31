import { defineConfig } from 'vitepress'

const siteUrl = 'https://saturn-vpn.github.io'
const orgUrl = 'https://github.com/saturn-vpn'
const defaultTitle = 'Saturn — One Command. One Link. One Connect Button.'
const defaultDescription =
  'Install a private Saturn VPN in one command, share one stable HTTPS link, and connect from Windows, macOS, Android, or iOS.'

function getCleanPath(relativePath: string): string {
  if (relativePath === 'index.md') return '/'
  if (relativePath === '404.md') return '/404.html'
  if (relativePath.endsWith('/index.md')) {
    return '/' + relativePath.slice(0, -'index.md'.length)
  }
  return '/' + relativePath.replace(/\.md$/, '')
}

export default defineConfig({
  title: 'Saturn',
  description: 'Open-source VPN ecosystem — SATURN v1.0.1 protocol, one-command self-hosted panel, stable share links, and native clients for Windows, macOS, Android, and iOS.',
  lang: 'en-US',
  cleanUrls: true,
  lastUpdated: true,
  appearance: 'dark',
  sitemap: {
    hostname: siteUrl,
  },
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['link', { rel: 'apple-touch-icon', href: '/favicon.svg' }],
    ['meta', { name: 'theme-color', content: '#0B0F1A' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'Saturn' }],
    ['meta', { property: 'og:image', content: `${siteUrl}/og-image.png` }],
    ['meta', { property: 'og:image:width', content: '1280' }],
    ['meta', { property: 'og:image:height', content: '640' }],
    ['meta', { property: 'og:image:alt', content: 'Saturn — Open-source VPN ecosystem' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:image', content: `${siteUrl}/og-image.png` }],
    [
      'script',
      { type: 'application/ld+json' },
      JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'Saturn',
        softwareVersion: '1.0.1',
        applicationCategory: 'SecurityApplication',
        operatingSystem: 'Linux, Windows, macOS, Android, iOS',
        url: `${siteUrl}/`,
        description: 'Open-source VPN ecosystem combining the SATURN v1.0.1 protocol, saturn-panel, stable share links, and native clients for Windows, macOS, Android, and iOS.',
        license: 'https://opensource.org/licenses/MIT',
        codeRepository: orgUrl,
      }),
    ],
  ],
  transformHead({ pageData }) {
    const cleanPath = getCleanPath(pageData.relativePath)
    const canonicalUrl = `${siteUrl}${cleanPath}`
    const rawTitle = (pageData.frontmatter.title as string | undefined) || pageData.title || ''
    const isHome = pageData.relativePath === 'index.md'
    const metaTitle = isHome
      ? rawTitle || defaultTitle
      : rawTitle
        ? `${rawTitle} | Saturn`
        : defaultTitle
    const metaDescription =
      (pageData.frontmatter.description as string | undefined) ||
      (isHome ? defaultDescription : pageData.description || defaultDescription)

    return [
      ['link', { rel: 'canonical', href: canonicalUrl }],
      ['meta', { property: 'og:url', content: canonicalUrl }],
      ['meta', { property: 'og:title', content: metaTitle }],
      ['meta', { property: 'og:description', content: metaDescription }],
      ['meta', { name: 'twitter:title', content: metaTitle }],
      ['meta', { name: 'twitter:description', content: metaDescription }],
    ]
  },
  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'Saturn',
    search: {
      provider: 'local',
    },
    nav: [
      { text: 'Guide', link: '/guide/getting-started' },
      { text: 'Protocol', link: '/protocol/' },
      { text: 'Panel', link: '/panel/' },
      { text: 'Clients', link: '/clients/' },
      { text: 'Contributing', link: '/contributing/' },
      {
        text: 'Releases',
        items: [
          { text: 'SATURN Protocol (v1.0.1)', link: `${orgUrl}/saturn/releases/latest` },
          { text: 'Saturn Panel (26.12.29)', link: `${orgUrl}/saturn-panel/releases/latest` },
          { text: 'Windows Client (v2.0.1)', link: `${orgUrl}/saturn-client-windows/releases/latest` },
          { text: 'macOS Client (v2.0.1)', link: `${orgUrl}/saturn-client-macos/releases/latest` },
          { text: 'Android Client (v2.0.1)', link: `${orgUrl}/saturn-client-android/releases/latest` },
          { text: 'iOS Client (v2.0.1)', link: `${orgUrl}/saturn-client-ios/releases/latest` },
          { text: 'Shared Core (v2.0.1)', link: `${orgUrl}/saturn-client-shared/releases/latest` },
        ],
      },
    ],
    sidebar: [
      {
        text: 'Guide',
        items: [
          { text: 'Getting Started', link: '/guide/getting-started' },
          { text: 'Architecture', link: '/guide/architecture' },
          { text: 'Security Model', link: '/guide/security' },
          { text: 'Design References', link: '/guide/design-references' },
        ],
      },
      {
        text: 'SATURN Protocol',
        items: [
          { text: 'Overview', link: '/protocol/' },
          { text: 'Wire Specification (v1.0)', link: '/protocol/specification' },
          { text: 'CLI & Deployment Guide', link: '/protocol/cli-guide' },
          { text: 'Comparison & Roadmap', link: '/protocol/comparison-roadmap' },
        ],
      },
      {
        text: 'Control Panel (saturn-panel)',
        items: [
          { text: 'Overview', link: '/panel/' },
          { text: 'Installation', link: '/panel/installation' },
          { text: 'Operations & Routing', link: '/panel/operations' },
          { text: 'Go Server Panel', link: '/panel/go-server-panel' },
          { text: 'API & Security Reference', link: '/panel/api-reference' },
        ],
      },
      {
        text: 'Native Clients',
        items: [
          { text: 'Client Matrix', link: '/clients/' },
          { text: 'Windows (WPF)', link: '/clients/windows' },
          { text: 'macOS (Avalonia)', link: '/clients/macos' },
          { text: 'Android (VpnService)', link: '/clients/android' },
          { text: 'iOS (NetworkExtension)', link: '/clients/ios' },
          { text: 'Shared Core (.NET 10)', link: '/clients/shared-core' },
        ],
      },
      {
        text: 'Community',
        items: [
          { text: 'Contributing & Builds', link: '/contributing/' },
        ],
      },
    ],
    socialLinks: [
      { icon: 'github', link: orgUrl },
    ],
    editLink: {
      pattern: `${orgUrl}/saturn-vpn.github.io/edit/main/docs/:path`,
      text: 'Edit this page on GitHub',
    },
    footer: {
      message: 'Released under the MIT License (SATURN protocol & clients) and Apache-2.0 (saturn-panel).',
      copyright: 'Copyright © 2026 Saturn Contributors',
    },
  },
})
