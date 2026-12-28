import { defineConfig } from 'vitepress'

const siteUrl = 'https://saturn-vpn.github.io'
const orgUrl = 'https://github.com/saturn-vpn'

export default defineConfig({
  title: 'Saturn',
  description: 'Open-source VPN ecosystem — SATURN v1.0 protocol, one-command self-hosted panel, stable share links, and native clients for Windows, macOS, Android, and iOS.',
  lang: 'en-US',
  cleanUrls: true,
  lastUpdated: true,
  appearance: 'dark',
  sitemap: {
    hostname: siteUrl,
  },
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['meta', { name: 'theme-color', content: '#0B0F1A' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'Saturn' }],
    ['meta', { property: 'og:title', content: 'Saturn — One Command. One Link. One Connect Button.' }],
    ['meta', { property: 'og:description', content: 'Install a private Saturn VPN in one command, share one stable HTTPS link, and connect from Windows, macOS, Android, or iOS.' }],
    ['meta', { property: 'og:url', content: `${siteUrl}/` }],
    ['meta', { property: 'og:image', content: `${siteUrl}/og-image.png` }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:title', content: 'Saturn — One Command. One Link. One Connect Button.' }],
    ['meta', { name: 'twitter:description', content: 'SATURN v1.0 protocol, one-command self-hosted panel, stable share links, and native cross-platform clients.' }],
    ['meta', { name: 'twitter:image', content: `${siteUrl}/og-image.png` }],
    [
      'script',
      { type: 'application/ld+json' },
      JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'Saturn',
        applicationCategory: 'SecurityApplication',
        operatingSystem: 'Linux, Windows, macOS, Android, iOS',
        url: `${siteUrl}/`,
        description: 'Open-source VPN ecosystem combining the SATURN v1.0 protocol, saturn-panel, stable share links, and native clients for Windows, macOS, Android, and iOS.',
        license: 'https://opensource.org/licenses/MIT',
        codeRepository: orgUrl,
      }),
    ],
  ],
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
          { text: 'SATURN Protocol (v1.0.0)', link: `${orgUrl}/saturn/releases/latest` },
          { text: 'Saturn Panel', link: `${orgUrl}/saturn-panel/releases/latest` },
          { text: 'Windows Client (v2.0.0)', link: `${orgUrl}/saturn-client-windows/releases/latest` },
          { text: 'macOS Client (v2.0.0)', link: `${orgUrl}/saturn-client-macos/releases/latest` },
          { text: 'Android Client (v2.0.0)', link: `${orgUrl}/saturn-client-android/releases/latest` },
          { text: 'iOS Client (v2.0.0)', link: `${orgUrl}/saturn-client-ios/releases/latest` },
          { text: 'Shared Core (v2.0.0)', link: `${orgUrl}/saturn-client-shared/releases/latest` },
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
