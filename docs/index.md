---
layout: home
title: Saturn — One Command. One Link. One Connect Button.
titleTemplate: false
description: Install a private Saturn VPN in one command with managed HTTPS, share one stable invite link, and connect from Windows, macOS, Android, or iOS.

hero:
  name: Saturn
  text: One command. One link. One connect button.
  tagline: Self-hosted VPN with managed HTTPS, stable invite links, and native clients for Windows, macOS, Android, and iOS.
  image:
    src: /logo.svg
    alt: Saturn shield logo
  actions:
    - theme: brand
      text: Getting Started
      link: /guide/getting-started
    - theme: alt
      text: Client Guides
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
    details: Send https://<host>/s/<token>. Browsers see an invite page with Open in Saturn; the Saturn app receives a JSON subscription and updates in place.
  - icon: 🌙
    title: SATURN v1.0.1 Protocol
    details: Rust transport with QUIC/HTTP3 and TCP/TLS H2 fallback, TLS 1.3 channel-bound Ed25519 identity, decoy responders, padding, TUN, and SSRF egress filtering.
  - icon: 🖥️
    title: Four Native Clients
    details: Windows (WPF), macOS (Avalonia), Android (VpnService), and iOS (NEPacketTunnelProvider), backed by one shared .NET 10 core.
  - icon: 🔀
    title: Routing & Split Tunneling
    details: Ordered domain, keyword, regex, IP/CIDR, port, and process rules, plus Xray routing, geodata, and upstream cascades from the panel.
  - icon: 🔒
    title: Secret Vaults & Revocation
    details: Profile secrets stay in DPAPI, macOS Keychain, Android Keystore, or iOS Keychain. Rotating a password keeps the link; revoking it invalidates the old token.
---

## Three steps

### 1. Owner — install with one command

Point your domain at the server, open **TCP 80/443** for Caddy and **TCP + UDP 8443** for the VPN endpoint, then run on Debian or Ubuntu. x86-64 is recommended; ARM64 is supported via the `saturn-linux-aarch64-<tag>.tar.gz` archive (release CI builds both `linux-x86_64` and `linux-aarch64`; check older releases for the asset):

```bash
curl -fsSL -o /tmp/saturn-bootstrap.sh https://github.com/saturn-vpn/saturn-panel/releases/latest/download/bootstrap.sh
sudo bash /tmp/saturn-bootstrap.sh --domain panel.example.com
```

**What you should see:** installer lines with these keys: `saturn <version> is installed`, `Open in a browser: https://panel.example.com/saturn/`, `Username: admin`, `Password: ...`, `Saved to: /root/saturn-signin.txt`, `First client: owner`, `VPN address: panel.example.com:8443`, `Invite link: https://panel.example.com/s/<token>`, `Open in Saturn: saturn://v1?sub=...`, and `Open TCP 8443 and UDP 8443 in the cloud/host firewall.` The `owner` client and first Saturn node are created automatically.

**If it didn't work:** check that DNS points to the server and TCP 80/443 are open (ACME needs both); open TCP and UDP 8443 for the VPN endpoint; if the panel URL does not open, check the host firewall and cloud security group.

Without a domain the panel runs over plain HTTP at `http://SERVER-IP:8080/saturn/`, the first node listens on TCP/UDP 443, and the installer gives you a direct `saturn://` link. Open TCP 8080 and TCP + UDP 443. Stable invite links require HTTPS and a domain. See [Panel Installation](/panel/installation) for all flags and access modes.

### 2. User — open the link and connect

1. Install Saturn from the release page for your platform: [Windows](/clients/windows), [macOS](/clients/macos), [Android](/clients/android), or [iOS](/clients/ios).
2. Open your share link `https://<host>/s/<token>` on that device and tap **Open in Saturn**, or paste the link into the app. If the owner exported the link in the Python panel, you can also scan the QR code shown on that export or invitation page.
3. Tap **Connect**.

**What you should see:** an invitation page with **Open in Saturn** in the browser; after opening it, a profile with the client name and one **Connect** button. Approve the system VPN permission once.

**If it didn't work:** install the client first, or copy the link and paste it into the app; a `401`/`403`/`404`/`410` response means the link is disabled or revoked; if the profile loads but Connect fails, ask the owner to open TCP and UDP 8443.

Opening the same link again updates the existing profile instead of creating a duplicate. The app refreshes the subscription immediately, shows the subscription as revoked on HTTP 401/403/404/410, and keeps using the cached profile during a temporary network outage.

### 3. Owner — manage access

Open **Clients**. The table itself shows each client's status and actions, not the invite link: add a client, then press **Export** in its row to reveal the invite link and QR code. In the Go panel, configure **Settings → Share links → Public HTTPS URL** and use **Share link** in the client row.

- **Rotate password** changes the transport credentials but keeps the same `/s/<token>` URL; clients pick up the new settings on refresh.
- **Disable client** makes the link return `403`; Saturn clients mark the subscription revoked and block connection.
- **Revoke invite link** (Python) / **Revoke share link** (Go) or **Delete client** invalidates the token (`404` for deleted or revoked links). The next **Export**/**Share link** creates a new link.
- Treat every share link as a password: send it over a trusted channel, use HTTPS, and never post it publicly.

**What you should see:** the **Clients** table lists username, status, usage (if available), and actions such as **Export** and **Revoke invite link**; the link and QR appear after pressing **Export**. After password rotation the same link keeps working, after disable it returns `403`, and after revoke/delete it returns `404`. Opening the link in a Saturn client refreshes the existing profile in place.

**If it didn't work:** a browser may show a cached page after revoke — verify in the client. A direct `saturn://` link (IP-only mode) is a snapshot and must be reissued when the server changes. After a domain change, old links stay bound to the old host: in the Python panel open the new domain and press **Export** again; in the Go panel update **Settings → Share links → Public HTTPS URL**.

## How one share link works

| Request | Response |
| --- | --- |
| Browser opens `https://<host>/s/<token>` | Invite page with **Open in Saturn** (`saturn://v1?sub=<encoded share URL>#name`) and copy button; the Python panel also renders a local QR code for the link |
| Saturn client requests the same URL with `Accept: application/json` | JSON subscription (`version: 1`) with server addresses, pin/certificate, device key, transport, and DNS hints |
| Client is disabled, expired, or over quota; Inbound disabled | `403` — app marks the subscription revoked and blocks connection |
| Stopped Endpoint (Go panel) | `409` — temporary error; client keeps the cached profile |
| Link is revoked or deleted | `404` (clients also treat `401`/`410` as revoked) |
| Server address, key, or certificate changes | Same URL; next refresh returns updated settings |
| Password rotated | Same URL; next refresh returns new credentials |

The Go panel (`saturn-server-panel`) exposes the same `/s/<token>` format on the HTTPS origin configured under **Settings → Share links → Public HTTPS URL** (click **Save public URL**). Changing that URL changes the origin for new and re-issued links; the token stays the same, and the old host keeps working while requests to it reach the panel and the token is not revoked. For a retired or compromised origin, revoke the links. Only the Python panel generates QR codes locally.

## Ecosystem

Versions below are the source versions in each repository's `main` branch; downloadable artifacts and their checksums are listed on each repository's Releases page.

| Component | Repository | Version | Stack | Docs |
| --- | --- | --- | --- | --- |
| **SATURN Protocol** | [saturn-vpn/saturn](https://github.com/saturn-vpn/saturn) | `v1.0.1` | Rust, QUIC/H3 + TCP/TLS H2, Ed25519, TUN | [Protocol →](/protocol/) |
| **Control Panel** | [saturn-vpn/saturn-panel](https://github.com/saturn-vpn/saturn-panel) | `26.12.29` | Python panel + Go `saturn-server-panel` | [Panel →](/panel/) |
| **Windows Client** | [saturn-vpn/saturn-client-windows](https://github.com/saturn-vpn/saturn-client-windows) | `v2.0.1` | .NET 10, WPF, Wintun, DPAPI | [Windows →](/clients/windows) |
| **macOS Client** | [saturn-vpn/saturn-client-macos](https://github.com/saturn-vpn/saturn-client-macos) | `v2.0.1` | .NET 10, Avalonia 11, Keychain | [macOS →](/clients/macos) |
| **Android Client** | [saturn-vpn/saturn-client-android](https://github.com/saturn-vpn/saturn-client-android) | `v2.0.1` | .NET 10 Android, `VpnService`, Keystore | [Android →](/clients/android) |
| **iOS Client** | [saturn-vpn/saturn-client-ios](https://github.com/saturn-vpn/saturn-client-ios) | `v2.0.1` | .NET 10 iOS, `NEPacketTunnelProvider` | [iOS →](/clients/ios) |
| **Shared Client Core** | [saturn-vpn/saturn-client-shared](https://github.com/saturn-vpn/saturn-client-shared) | `v2.0.1` | Portable `net10.0` libraries | [Shared Core →](/clients/shared-core) |

## License

SATURN protocol and the native clients are MIT-licensed. `saturn-panel` is Apache-2.0 licensed.
