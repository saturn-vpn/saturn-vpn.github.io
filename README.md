<p align="center">
  <img src="https://raw.githubusercontent.com/sartun-vpn/.github/main/assets/banners/saturn-vpn.github.io.svg" alt="Saturn Documentation" width="100%" />
</p>

# Saturn Documentation

Source repository for the official English documentation site at **[https://sartun-vpn.github.io/](https://sartun-vpn.github.io/)**, built with [VitePress](https://vitepress.dev/) and automatically deployed via GitHub Pages.

## Local development

```bash
npm install
npm run docs:dev
npm run docs:check-links
npm run docs:build
```

`npm run docs:check-links` validates relative links, root-relative docs paths, and heading anchors in the Markdown sources. The deploy workflow runs it before building the site.

## Coverage

- **Guide** — Getting Started (server owner, user, access management), Architecture, Security Model
- **SATURN Protocol (`v1.0.0`)** — QUIC/H3 + TCP/TLS H2 transport, wire specification, CLI guide, comparison & roadmap
- **Control Panel (`saturn-panel`)** — One-command install with first node and owner invite, stable `/s/<token>` share links, operations, Xray routing, Go `saturn-server-panel`, API reference
- **Native Clients (`v2.0.0`)** — Windows (WPF), macOS (Avalonia), Android (`VpnService`), iOS (`NetworkExtension`), and the `.NET 10` shared core
- **Contributing** — Local build instructions and release conventions

## Repository layout

```text
docs/                 Markdown pages and VitePress theme
docs/public/          Static assets (logo, screenshots, robots.txt)
docs/.vitepress/      VitePress configuration
scripts/check-links.mjs  Local link and anchor checker used in CI
.github/workflows/    GitHub Pages deployment
```
