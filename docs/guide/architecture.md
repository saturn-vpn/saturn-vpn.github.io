---
description: How the Saturn control panels, Rust SATURN v1.0.1 transport engine, stable share-link subscriptions, and shared .NET 10 client core fit together.
---

# Architecture

The **Saturn** ecosystem separates control plane administration, transport engines, portable client logic, and native OS integration into independently releasable repositories. For the onboarding rationale and current gaps, see [Design References](/guide/design-references).

```text
┌──────────────────────────────────────────────────────────────────────┐
│                         Server Control Plane                         │
│  saturn-panel (Python)                 saturn-server-panel (Go)      │
│  one-command install, Caddy HTTPS,     independent compact panel,    │
│  first node + owner client, routing    multi-inbound, Public HTTPS URL│
│  Xray, backups, guarded updates        loopback admin, API tokens    │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ server.toml + devices.toml, /clients, /s/<token>
                                ▼
┌──────────────────────────────────────────────────────────────────────┐
│                         Transport Layer                              │
│  SATURN v1.0.1 (Rust: saturn-core + saturn-node)                     │
│  QUIC/HTTP3 + TCP/TLS 1.3 MuxFrame fallback · TLS 1.3 Ed25519 auth   │
│  decoy responders · SOCKS5/HTTP CONNECT · TUN · loopback admin API   │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ engine process, C-ABI, or JNI (saturn-ffi)
                                ▼
┌──────────────────────────────────────────────────────────────────────┐
│                Shared Portable Client Core (.NET 10, v2.0.1)         │
│  Saturn.Core · Saturn.Engine · Saturn.Routing · Saturn.Desktop       │
│  Saturn.AppLogic · Saturn.Presentation (UiContract)                  │
└──────┬─────────────────┬──────────────────┬─────────────────┬────────┘
       ▼                 ▼                  ▼                 ▼
   Windows WPF     macOS Avalonia    Android VpnService   iOS NEPacket
    (Wintun)       (Keychain/TUN)    (JNI + Keystore)    TunnelProvider
```

## Key architectural boundaries

### 1. Control plane (`saturn-panel`)

The `saturn-panel` repository ships two deployment models:

- **Primary Python panel** — installs with one command, runs as `saturn.service` with an endpoint as `saturn-endpoint.service`, manages Caddy/ACME, Xray routing and cascades, geodata, backups, and guarded updates with rollback. With `--domain` it creates the first Saturn node, the first `owner` client, and its stable share link.
- **Independent Go panel** (`saturn-server-panel/`) — Go standard library only, one binary, loopback-only admin UI, multiple isolated Inbounds, API tokens, **Settings → Share links → Public HTTPS URL**, client portal, quotas, scheduled backups.

Both panels generate `server.toml` / `devices.toml` for the Saturn endpoint and expose a public share route `/s/<token>` when an HTTPS origin is configured. The Python panel derives that origin from the HTTPS request (behind Caddy); the Go panel uses the configured Public HTTPS URL. The Python panel is the primary one-command path; the Go panel is the compact multi-inbound alternative.

### 2. Transport engine (`saturn` v1.0.1)

- **Rust workspace:** `saturn-core` (wire codecs, Ed25519 TLS 1.3 channel binding, grants, policy/accounting, URI codec, CIDR math), `saturn-node` (QUIC/H3 + TCP/TLS `MuxFrame` fallback, decoys, padding, SOCKS5/HTTP CONNECT, TUN, admin API, CLI binaries), and `saturn-ffi` (C-ABI and Android JNI).
- **Dual transport:** QUIC v1 over UDP is primary; TCP/TLS 1.3 (`TCP_AUTH_PREFACE` + binary `MuxFrame` multiplexing with `h2`/`http/1.1` ALPN) serves as fallback when UDP is blocked. Both share the same endpoint and authentication.
- **Server identity:** pinned TLS certificate (self-signed deterministic cert from the server key, uploaded PEM, or ACME certificate managed by the panel). Device identity is a separate Ed25519 key pair registered in `devices.toml`.

### 3. Share-link and subscription layer

```text
Owner                    Browser                    Saturn client
  │  copies /s/<token>      │                            │
  ├────────────────────────>│  Accept: text/html         │
  │                         │<───────────────────────────┤
  │                         │  invite page + Open in Saturn
  │                         │                            │
  │                         └── saturn://v1?sub=<share URL>#name ──> app
  │                                                      │  Accept: application/json
  │                                                      ├── GET /s/<token> ──> JSON v1
  │                                                      │  update profile in place
  │                                                      │  one Connect button
```

The same HTTPS URL is stable across endpoint address, key, and certificate changes. Rotating the password changes only the credentials returned by the subscription; revoking the link changes the token and invalidates the old URL.

### 4. Client architecture (`saturn-client-shared` v2.0.1)

All four clients share plain `net10.0` libraries through the `shared/` git submodule. Architecture unit tests enforce that no WPF, WinForms, Avalonia, UIKit, or Android references leak into portable assemblies.

- **`IVpnBackend` / `IVpnSession`** — `DesktopVpnBackend` runs the engine process plus a local mixed HTTP/SOCKS5 router; mobile backends (`AndroidVpnBackend`, `iOSVpnBackend`) disable proxy mode and hand configuration to `VpnService` or `NEPacketTunnelProvider`.
- **`ISecretProtector`** — platform secret vaults: DPAPI, macOS Keychain, Android Keystore (wrapping a master key), and iOS Keychain Sharing.
- **`SubscriptionClient` and `DeepLinkCodec`** — parse share links and `saturn://v1`, fetch JSON subscriptions, mark revoked links (`401`/`403`/`404`/`410`), and retain the cached profile during temporary failures.
- **`UiContract`** — single source of truth for navigation tabs, user-facing labels, and dark/light palettes; checked in CI by `shared/scripts/check-ui-contract.py`.
