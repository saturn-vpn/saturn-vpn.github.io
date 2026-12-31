---
description: Self-hosted Python and Go control panels for Saturn endpoints with one-command HTTPS setup, revocable share links, Xray routing, and backups.
---

# Control Panel (`saturn-panel`)

**`saturn-panel`** is the self-hosted control plane for Saturn. It manages a Saturn endpoint, issues stable share links for clients, and bundles Xray routing, backups, and updates. The same repository contains **`saturn-server-panel`**, an independent compact Go panel for multi-inbound deployments.

## What one command gives you

<div class="screenshot-grid-wide">
  <img src="/images/panel-dashboard.png" alt="Saturn Python control panel dashboard showing service status and node readiness" />
  <img src="/images/panel-clients.png" alt="Saturn client export page with stable HTTPS share link, deep link, and QR code" />
</div>

<div class="screenshot-invite-preview">
  <img src="/images/panel-invite.png" alt="Saturn HTTPS one-click invite page rendered for browsers with QR code and platform download buttons" />
</div>

With `--domain`, the installer produces a ready-to-use deployment:

- **Panel:** managed HTTPS at `https://<domain>/saturn/`, with generated admin credentials saved to `/root/saturn-signin.txt` (`0600`).
- **First endpoint:** a Saturn node created with a certificate and listening port (8443 by default behind Caddy).
- **First client:** an `owner` client whose invite link `https://<domain>/s/<token>` is printed by the installer.
- **Invite links:** one stable HTTPS URL per client, shown when you press **Export** in the client's row (or use **Export options**). A browser sees an invitation page with **Open in Saturn**, a QR code on the Python panel, and a copy button; a Saturn client requesting JSON receives a versioned subscription, updates its profile in place, and connects with one button.

Without a domain, the panel runs over plain HTTP, the first node listens on TCP/UDP 443, and the installer exposes a direct `saturn://v1` link. Stable `/s/<token>` invite links require HTTPS and a domain.

## Two panels, one repository

| Panel | Language | Positioning | Best for |
| --- | --- | --- | --- |
| **Python `saturn-panel`** (primary) | Python 3.9+ | One-command installer, Caddy HTTPS, first node and owner client, Xray routing, TOTP, backups, guarded updates with rollback | Most self-hosted single-server deployments |
| **Go `saturn-server-panel`** | Go standard library only | Independent compact panel, loopback-only admin UI, one Endpoint process and certificate per Inbound, **Settings → Share links → Public HTTPS URL**, stable `/s/<token>` links, API tokens, client portal, quotas | Multi-inbound or minimal-footprint deployments |

## Share links and access states

Each client can have one stable invite link, issued on demand:

```text
https://<host>/s/<token>
```

- **Exporting the link:** in the **Python panel**, press **Export** (or **Export options**) in the client's row; the invite link and QR code are shown on that page, not in the **Clients** table itself. In the **Go panel**, configure **Settings → Share links → Public HTTPS URL** first, then use **Share link** in the client row.
- **Stable by design:** changing the endpoint address, transport keys, or certificate does not change the URL. Clients refresh the subscription and keep using the same profile.
- **Origin:** the Python panel derives the origin from the HTTPS request (behind Caddy); the Go panel uses the configured Public HTTPS URL. Old links stay tied to the old host in both panels.
- **Rotate password:** changes transport credentials while preserving the token and URL.
- **Disable client:** the link returns `403`; Saturn clients mark the subscription revoked and block connection. In the Go panel, a stopped Endpoint returns `409` (temporary error).
- **Revoke invite link** (Python) / **Revoke share link** (Go), or **Delete client:** the old token is invalidated and returns `404` (clients also treat `401` and `410` as revoked).
- **Secret handling:** the token is a bearer credential. The panel serves it over HTTPS, does not log it, and expects owners to share links only through trusted channels. Anyone with the link can fetch the subscription until it is revoked.

## Capabilities

- **Clients:** add, edit, enable/disable, bulk actions, delete, rotate passwords, per-client TLS/h2 limits, **Export** invite link and QR (Python panel), **Share link** (Go panel), export direct `saturn://v1` links and TOML.
- **TLS & certificates:** managed admin HTTPS via Caddy (or external proxy); endpoint certificates can be self-signed (embedded into exported links), uploaded PEMs, existing files, or Let's Encrypt HTTP-01 via Certbot with `saturn-acme.timer`.
- **Routing & cascades:** Xray outbounds (HTTP, SOCKS5, VLESS, VMess, Trojan, Shadowsocks, Saturn cascades) with ordered domain/IP/geodata/port rules.
- **Security:** password hashing, optional TOTP 2FA, IP/CIDR allowlist, CSRF protection, CSP/HSTS under HTTPS, bounded rate limits, and an administrative activity log.
- **Operations:** metrics history, service diagnostics, ZIP backups (manual and scheduled), and guarded updates with rollback.

## Where to go next

- [Panel Installation](/panel/installation) — one-command install, flags, access modes, recovery.
- [Operations & Routing](/panel/operations) — client and link lifecycle, TLS, Xray routing, backups.
- [Go Server Panel](/panel/go-server-panel) — **Settings → Share links → Public HTTPS URL**, `/s/<token>` links, API tokens.
- [API & Security Reference](/panel/api-reference) — share endpoint contract, subscription JSON, auth and headers.
- [saturn-vpn/saturn-panel releases](https://github.com/saturn-vpn/saturn-panel/releases) — published installers and release notes.
