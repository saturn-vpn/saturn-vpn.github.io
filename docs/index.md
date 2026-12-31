---
layout: home
title: Saturn — One Command. One Link. One Connect Button.
titleTemplate: false
description: Install a private Saturn VPN in one command with managed HTTPS, share one stable invite link, and connect from Windows, macOS, Android, or iOS.

hero:
  name: Saturn
  text: One command. One link. One connect button.
  tagline: Open-source self-hosted VPN with managed HTTPS, stable invite links, and native clients for Windows, macOS, Android, and iOS.
  image:
    src: /logo.svg
    alt: Saturn ringed planet logo
  actions:
    - theme: brand
      text: Get Started
      link: /guide/getting-started
    - theme: alt
      text: Download Clients
      link: /clients/
    - theme: alt
      text: GitHub
      link: https://github.com/saturn-vpn

features:
  - icon: ⚡
    title: One-Command Server
    details: Run the installer with --domain to get the panel, managed HTTPS via Caddy, the first Saturn node, an owner client, and a ready invite link.
  - icon: 🔗
    title: Stable Share Links
    details: Send https://<host>/s/<token>. Browsers see an invite page with Open in Saturn; Saturn apps receive JSON subscriptions and update in place.
  - icon: 🛡️
    title: SATURN v1.0.1 Protocol
    details: Rust transport with QUIC/HTTP3 and TCP/TLS H2 fallback, TLS 1.3 channel-bound Ed25519 identity, decoy responders, padding, TUN, and SSRF filtering.
  - icon: 🖥️
    title: Four Native Clients
    details: Windows (WPF), macOS (Avalonia), Android (VpnService), and iOS (NEPacketTunnelProvider), unified by one shared .NET 10 core.
  - icon: 🔀
    title: Routing & Split Tunneling
    details: Ordered domain, keyword, regex, IP/CIDR, port, and process rules, plus Xray routing, geodata, and upstream cascades from the panel.
  - icon: 🔒
    title: Secret Vaults & Revocation
    details: Profile secrets stay in DPAPI, macOS Keychain, Android Keystore, or iOS Keychain. Rotating a password keeps the link; revoking invalidates it.
---

<p class="saturn-eyebrow">Visual Preview</p>

## See Saturn in Action

<p class="saturn-lead">Real screenshots captured directly from the Saturn desktop client, self-hosted control panel, and one-click HTTPS invite page.</p>

<div class="saturn-showcase">
  <figure class="saturn-shot-card">
    <img src="/images/screenshot-dark.png" alt="Saturn VPN client home screen in dark theme" loading="lazy" />
    <figcaption><strong>Kinetic orb (dark)</strong> — one-tap connect with Proxy &amp; Whole Device modes.</figcaption>
  </figure>
  <figure class="saturn-shot-card">
    <img src="/images/screenshot-connected.png" alt="Saturn VPN client connected over QUIC showing protected status and latency" loading="lazy" />
    <figcaption><strong>Protected (QUIC)</strong> — live throughput, latency indicator, and session timer.</figcaption>
  </figure>
  <figure class="saturn-shot-card">
    <img src="/images/screenshot-light.png" alt="Saturn VPN client home screen in light theme" loading="lazy" />
    <figcaption><strong>Light theme</strong> — adaptive Dark, Light, and System palettes across clients.</figcaption>
  </figure>
</div>

<div class="saturn-showcase-wide">
  <div class="saturn-stack">
    <figure class="saturn-shot-card">
      <img src="/images/panel-dashboard.png" alt="Saturn self-hosted control panel dashboard showing service status and node readiness" loading="lazy" />
      <figcaption><strong>Self-hosted panel</strong> — service readiness, client access, TLS certificates, Xray routing, backups, and guarded updates.</figcaption>
    </figure>
    <figure class="saturn-shot-card">
      <img src="/images/panel-clients.png" alt="Saturn client export view with stable HTTPS share link, deep link, and local QR code" loading="lazy" />
      <figcaption><strong>Client export &amp; QR</strong> — one stable revocable <code>/s/&lt;token&gt;</code> link and local QR code per client.</figcaption>
    </figure>
  </div>
  <figure class="saturn-shot-card">
    <img src="/images/panel-invite.png" alt="Saturn HTTPS one-click invite page with Open in Saturn button, QR code, and platform downloads" loading="lazy" />
    <figcaption><strong>One-click invite page</strong> — strict CSP, local QR code, copyable link, and direct client downloads.</figcaption>
  </figure>
</div>

<p class="saturn-eyebrow">Quick Start</p>

## Deploy in Three Steps

<div class="saturn-steps">
  <div class="saturn-step-card">
    <div class="saturn-step-num">01</div>
    <h3>One-Command Server</h3>
    <p>Point a domain at your Debian/Ubuntu server, open <strong>TCP 80/443</strong> and <strong>TCP + UDP 8443</strong>, and run the bootstrap installer. It deploys Caddy HTTPS, the first Saturn node, and an <code>owner</code> client.</p>
  </div>
  <div class="saturn-step-card">
    <div class="saturn-step-num">02</div>
    <h3>One Stable HTTPS Link</h3>
    <p>Send <code>https://&lt;host&gt;/s/&lt;token&gt;</code> over a trusted channel. Browsers render the invite page with a QR code; Saturn clients fetch the versioned JSON subscription automatically.</p>
  </div>
  <div class="saturn-step-card">
    <div class="saturn-step-num">03</div>
    <h3>One Connect Button</h3>
    <p>Install Saturn on Windows, macOS, Android, or iOS, tap <strong>Open in Saturn</strong>, and press <strong>Connect</strong>. Rotate passwords without replacing links, or disable/revoke instantly.</p>
  </div>
</div>

```bash
curl -fsSL -o /tmp/saturn-bootstrap.sh https://github.com/saturn-vpn/saturn-panel/releases/latest/download/bootstrap.sh
sudo bash /tmp/saturn-bootstrap.sh --domain panel.example.com
```

Without a domain the panel runs over plain HTTP on port `8080` with a direct `saturn://v1` snapshot link; stable revocable `/s/<token>` share links require HTTPS. See [Getting Started](/guide/getting-started) and [Panel Installation](/panel/installation) for full flags, firewall details, and troubleshooting.

<p class="saturn-eyebrow">Ecosystem</p>

## Download &amp; Explore

<div class="saturn-platforms">
  <div class="saturn-platform-card">
    <div class="saturn-platform-head"><strong>Windows</strong><span class="saturn-version">v2.0.1</span></div>
    <p>WPF (.NET 10) with Apps &amp; Web proxy, Wintun TUN mode, DPAPI vault, split tunneling, and system tray.</p>
    <div class="saturn-platform-links">
      <a href="/clients/windows">Guide →</a>
      <a href="https://github.com/saturn-vpn/saturn-client-windows/releases/latest">Releases</a>
    </div>
  </div>
  <div class="saturn-platform-card">
    <div class="saturn-platform-head"><strong>macOS</strong><span class="saturn-version">v2.0.1</span></div>
    <p>Avalonia 11 (.NET 10) for Apple Silicon &amp; Intel with Keychain encryption, LaunchAgent, and DMG/ZIP bundles.</p>
    <div class="saturn-platform-links">
      <a href="/clients/macos">Guide →</a>
      <a href="https://github.com/saturn-vpn/saturn-client-macos/releases/latest">Releases</a>
    </div>
  </div>
  <div class="saturn-platform-card">
    <div class="saturn-platform-head"><strong>Android</strong><span class="saturn-version">v2.0.1</span></div>
    <p>Native <code>VpnService</code> + JNI core with Android Keystore, Always-On VPN, TalkBack, and signed APK/AAB.</p>
    <div class="saturn-platform-links">
      <a href="/clients/android">Guide →</a>
      <a href="https://github.com/saturn-vpn/saturn-client-android/releases/latest">Releases</a>
    </div>
  </div>
  <div class="saturn-platform-card">
    <div class="saturn-platform-head"><strong>iOS</strong><span class="saturn-version">v2.0.1</span></div>
    <p>UIKit + <code>NEPacketTunnelProvider</code> with <code>SaturnCore.xcframework</code>, Keychain Sharing, and On-Demand.</p>
    <div class="saturn-platform-links">
      <a href="/clients/ios">Guide →</a>
      <a href="https://github.com/saturn-vpn/saturn-client-ios/releases/latest">Releases</a>
    </div>
  </div>
  <div class="saturn-platform-card">
    <div class="saturn-platform-head"><strong>Control Panel</strong><span class="saturn-version">26.12.29</span></div>
    <p>Primary Python panel (Caddy HTTPS, Xray routing, TOTP, backups) plus zero-dependency Go multi-inbound panel.</p>
    <div class="saturn-platform-links">
      <a href="/panel/">Guide →</a>
      <a href="https://github.com/saturn-vpn/saturn-panel/releases/latest">Releases</a>
    </div>
  </div>
  <div class="saturn-platform-card">
    <div class="saturn-platform-head"><strong>SATURN Protocol</strong><span class="saturn-version">v1.0.1</span></div>
    <p>Rust workspace with QUIC/H3 + TCP/TLS H2 server/client, active-probe decoy, Ed25519 auth, and C-ABI/JNI.</p>
    <div class="saturn-platform-links">
      <a href="/protocol/">Spec →</a>
      <a href="https://github.com/saturn-vpn/saturn/releases/latest">Releases</a>
    </div>
  </div>
</div>

## How One Share Link Works

| Request | Response |
| --- | --- |
| Browser opens `https://<host>/s/<token>` | Invite page with **Open in Saturn** (`saturn://v1?sub=<encoded share URL>#name`) and copy button; the Python panel also renders a local QR code |
| Saturn client requests with `Accept: application/json` | JSON subscription (`version: 1`) with server addresses, pin/certificate, device key, transport, and DNS hints |
| Client disabled, expired, or over quota | `403` — app marks the subscription revoked and blocks connection |
| Stopped Endpoint (Go panel) | `409` — temporary error; client keeps the cached profile |
| Link revoked or deleted | `404` (clients also treat `401`/`410` as revoked) |
| Server address, key, certificate, or password rotated | Same URL; next refresh applies updated settings in place |

The Go panel (`saturn-server-panel`) exposes the same `/s/<token>` format on the origin configured under **Settings → Share links → Public HTTPS URL**. Only the Python panel generates QR codes locally.

## Repositories &amp; License

| Component | Repository | Version | Stack | License |
| --- | --- | --- | --- | --- |
| **SATURN Protocol** | [saturn-vpn/saturn](https://github.com/saturn-vpn/saturn) | `v1.0.1` | Rust, QUIC/H3 + TCP/TLS H2, Ed25519, TUN | MIT |
| **Control Panel** | [saturn-vpn/saturn-panel](https://github.com/saturn-vpn/saturn-panel) | `26.12.29` | Python panel + Go `saturn-server-panel` | Apache-2.0 |
| **Shared Client Core** | [saturn-vpn/saturn-client-shared](https://github.com/saturn-vpn/saturn-client-shared) | `v2.0.1` | Portable `net10.0` libraries | MIT |
| **Windows Client** | [saturn-vpn/saturn-client-windows](https://github.com/saturn-vpn/saturn-client-windows) | `v2.0.1` | .NET 10, WPF, Wintun, DPAPI | MIT |
| **macOS Client** | [saturn-vpn/saturn-client-macos](https://github.com/saturn-vpn/saturn-client-macos) | `v2.0.1` | .NET 10, Avalonia 11, Keychain | MIT |
| **Android Client** | [saturn-vpn/saturn-client-android](https://github.com/saturn-vpn/saturn-client-android) | `v2.0.1` | .NET 10 Android, `VpnService`, Keystore | MIT |
| **iOS Client** | [saturn-vpn/saturn-client-ios](https://github.com/saturn-vpn/saturn-client-ios) | `v2.0.1` | .NET 10 iOS, `NEPacketTunnelProvider` | MIT |
| **Documentation** | [saturn-vpn/saturn-vpn.github.io](https://github.com/saturn-vpn/saturn-vpn.github.io) | — | VitePress | MIT |
