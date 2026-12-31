---
description: Install and use Saturn for Windows (WPF, .NET 10) with Apps & Web proxy mode, Whole Device Wintun mode, DPAPI storage, and rule routing.
---

# Windows Client (`saturn-client-windows`)

A modern, minimal Saturn VPN client for Windows 10/11 (x64) built with **WPF** and **.NET 10**. Current source version: **2.0.1**.

<div class="screenshot-grid">
  <img src="/images/screenshot-dark.png" alt="Saturn for Windows home screen in dark theme" />
  <img src="/images/screenshot-connected.png" alt="Saturn for Windows connected over QUIC showing protected status and latency" />
  <img src="/images/screenshot-light.png" alt="Saturn for Windows home screen in light theme" />
  <img src="/images/screenshot-servers.png" alt="Saturn for Windows servers list" />
  <img src="/images/screenshot-routing.png" alt="Saturn for Windows routing rules" />
  <img src="/images/screenshot-logs.png" alt="Saturn for Windows logs view" />
</div>

## Install

1. Open the [Windows Client Releases page](https://github.com/saturn-vpn/saturn-client-windows/releases/latest).
2. Download `saturn-client-windows-win-x64-setup.exe` and verify its SHA-256 against the `SHA256SUMS.txt` published with that release.
3. Run the installer. It installs Saturn per-user (no administrator rights required), creates Start Menu and optional Desktop shortcuts, registers the `saturn://` link handler, and adds an uninstaller in **Settings → Apps**. A portable `saturn-client-windows-win-x64.zip` archive is also published — extract it to a writable folder and run `Saturn.exe`.

Builds may be unsigned; if Windows SmartScreen warns on first launch, choose **More info → Run anyway** only after verifying the checksum and release source.

## Connect with a share link

1. Open the link from your server owner (`https://<host>/s/<token>`), or copy it.
2. In Saturn, add a server by pasting the link. The app also accepts `saturn://v1?sub=...` and direct `saturn://v1?...` links, TOML configs, subscription JSON, files, and clipboard content.
3. Tap the central orb to **Connect**. TUN mode requests UAC elevation once.

Opening the same share link again updates the existing profile rather than adding a duplicate. Subscription refresh applies new server addresses, passwords, or certificates automatically. If the owner disabled or revoked the link (`401`/`403`/`404`/`410`), the app marks the subscription revoked and blocks connection.

## Modes

- **Apps & Web (Proxy, default):** runs Saturn on a local SOCKS5 listener behind the built-in mixed HTTP/HTTPS + SOCKS5 router and configures the WinINet system proxy. No administrator rights are required, and routing-rule changes reload without reconnecting.
- **Whole Device (TUN):** uses the bundled **Wintun** adapter for TCP, UDP, and ICMP system-wide tunneling with split-tunneling exclusions. Prompts for UAC elevation.

## Features

- **Share links and import:** HTTPS share links with automatic subscription refresh, `saturn://v1` deep links with subscription-only and direct forms, TOML files, clipboard, and file import.
- **Routing:** ordered rules by domain/subdomain, keyword, regex, IP/CIDR (`geoip:ru`, `geoip:cn`, `geoip:private`), port/range, process name, and TCP/UDP protocol.
- **Security:** fail-closed Windows DPAPI (`CRYPTPROTECT_UI_FORBIDDEN`) secret storage with buffer zeroing, SID-restricted single-instance pipe acquired before initialization, `SHA256SUMS.txt`-verified engine downloads, and client installers/ZIPs free of server binaries or debug symbols.
- **UX:** auto-connect server selector, live speed sparkline, ping indicator, system tray with Connect/Cancel/Disconnect, rotating logs, and dark/light/system themes.

## Data storage and CLI flags

Data lives under `%LocalAppData%\Saturn`:

- `settings.json`, `profiles.json` (secrets encrypted with DPAPI), `routing.json`, `runtime\`, `logs\`, `engine\`.

For portable or automated runs, override the data root with `SATURN_HOME` and isolate the single-instance mutex/pipe with `SATURN_INSTANCE`.

Supported CLI flags: `--page <dashboard|servers|routing|logs|settings>`, `--import <path|uri>`, `--mode tun`, `--connect-profile <guid>`, `--minimized`, `--autostart`, `--elevated`, `--screenshot <path>`, `--screenshot-delay <ms>`, `--auto-exit <ms>`.

See [Shared Core](/clients/shared-core) for subscription and deep-link behavior shared with the other clients.
