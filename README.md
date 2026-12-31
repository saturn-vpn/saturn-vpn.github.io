<p align="center">
  <img src="https://raw.githubusercontent.com/saturn-vpn/.github/main/assets/banners/saturn-vpn.github.io.svg" alt="Saturn Documentation" width="100%" />
</p>

<p align="center">
  <a href="https://github.com/saturn-vpn/saturn-vpn.github.io/actions/workflows/deploy.yml"><img src="https://github.com/saturn-vpn/saturn-vpn.github.io/actions/workflows/deploy.yml/badge.svg" alt="Deploy Docs" /></a>
  <a href="https://saturn-vpn.github.io/"><img src="https://img.shields.io/badge/docs-saturn--vpn.github.io-8B5CF6" alt="Live Docs" /></a>
  <a href="https://github.com/saturn-vpn/.github/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-10D99B" alt="License" /></a>
</p>

<p align="center">
  <a href="https://saturn-vpn.github.io/">Website</a> ·
  <a href="https://saturn-vpn.github.io/guide/getting-started">Getting Started</a> ·
  <a href="https://github.com/saturn-vpn/saturn">Protocol</a> ·
  <a href="https://github.com/saturn-vpn/saturn-panel">Panel</a> ·
  <a href="https://github.com/saturn-vpn/saturn-client-windows">Windows</a> ·
  <a href="https://github.com/saturn-vpn/saturn-client-macos">macOS</a> ·
  <a href="https://github.com/saturn-vpn/saturn-client-android">Android</a> ·
  <a href="https://github.com/saturn-vpn/saturn-client-ios">iOS</a> ·
  <a href="https://github.com/saturn-vpn/saturn-client-shared">Shared Core</a>
</p>

# Saturn Documentation

Source repository for the official English documentation site at **[https://saturn-vpn.github.io/](https://saturn-vpn.github.io/)**, built with [VitePress](https://vitepress.dev/) and automatically deployed via GitHub Pages.

## Local development

```bash
npm install
npm run docs:dev
npm run docs:check-links
npm run docs:build
```

`npm run docs:check-links` validates relative links, root-relative docs paths, and heading anchors in the Markdown sources. The deploy workflow runs it before building the site.

## Highlights

- **Flagship landing page** — live client/panel/invite visual showcases, 3-step deployment flow, platform download cards, and share-link lifecycle table
- **Per-page SEO** — unique canonical URLs, Open Graph/Twitter cards, `og:image` dimensions, JSON-LD `SoftwareApplication`, `sitemap.xml`, and `robots.txt`
- **Accessibility & themes** — adaptive dark/light cosmic palette, `:focus-visible` outlines, reduced-motion support, and responsive mobile-first grids

## Coverage

- **Guide** — Getting Started (server owner, user, access management), Architecture, Security Model
- **SATURN Protocol (`v1.0.1`)** — QUIC/H3 + TCP/TLS H2 transport, wire specification, CLI guide, comparison & roadmap
- **Control Panel (`saturn-panel`)** — One-command install with first node and owner invite, stable `/s/<token>` share links, operations, Xray routing, Go `saturn-server-panel`, API reference
- **Native Clients (`v2.0.1`)** — Windows (WPF), macOS (Avalonia), Android (`VpnService`), iOS (`NetworkExtension`), and the `.NET 10` shared core
- **Contributing** — Local build instructions and release conventions

## Repository layout

```text
docs/                 Markdown pages and VitePress theme
docs/public/          Static assets (logo, screenshots, robots.txt)
docs/.vitepress/      VitePress configuration
scripts/check-links.mjs  Local link and anchor checker used in CI
.github/workflows/    GitHub Pages deployment
```
