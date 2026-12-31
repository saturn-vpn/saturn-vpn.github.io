---
description: Manage Saturn clients, rotate passwords, revoke share links, configure endpoint server.toml settings, and set up Xray routing and backups.
---

# Operations & Routing

## Clients and invitations

Create one client per person or device. A stable invite link is issued on demand and has the form:

```text
https://<host>/s/<token>
```

- **Python panel:** the **Clients** table shows usernames, statuses, usage and actions. Press **Export** in the client's row (or use **Export options**) to display the invite link and QR code; **Revoke invite link** is in the row's action menu.
- **Go panel:** first set **Settings → Share links → Public HTTPS URL** and click **Save public URL**. In each Inbound's client row, **Share link** displays and copies the link and **Revoke share link** invalidates it. The Go panel's invitation page has no QR code.

The link is both a human invitation and a machine subscription endpoint:

| Consumer | What it receives |
| --- | --- |
| Browser | HTML invitation page with **Open in Saturn** (`saturn://v1?sub=<encoded share URL>#name`) and a copy button; the Python panel also shows a local QR code (no external QR service) |
| Saturn client (`Accept: application/json`) | JSON subscription (`version: 1`) with server addresses, SNI, pin/certificate, device key, transport, and DNS hints |
| Disabled, expired, or over-quota client; disabled Inbound | `403` — clients mark the subscription revoked and block connection |
| Stopped Endpoint or unset/cleared Public HTTPS URL (Go panel) | `409` — temporary error; clients keep the cached profile |
| Deleted or revoked link | `404`; clients also treat `401` and `410` as revoked |

### Share links and revocation

Use the lifecycle actions according to what was exposed:

| Action | URL `/s/<token>` | Transport credentials | Effect on clients |
| --- | --- | --- | --- |
| **Rotate password** | Unchanged | Replaced | Next subscription refresh updates the profile; no new link is needed. In the Go panel the token is kept and only `device_key` changes in the JSON |
| **Disable client** | Unchanged | Preserved | Link returns `403`; clients mark the subscription revoked and block connection |
| **Re-enable client** | Unchanged | Preserved | Refresh succeeds again; cached profile becomes usable |
| **Revoke invite link** (Python) / **Revoke share link** (Go) | Token invalidated; the next **Export**/**Share link** creates a new link | Invalidated | Old URL returns `404`; every device must import the new link |
| **Delete client** | Removed | Removed | Old URL returns `404`; connected access stops after the endpoint applies the change |
| **Change address / certificate / key** | Unchanged | Unchanged (or rotated) | Next refresh returns updated settings under the same URL |

Notes:

- **The token is a password.** Use HTTPS only. The panels do not log full tokens and invite/subscription responses are marked `no-store`; still, avoid pasting share links into public chats, issue trackers, or screenshots.
- **Revocation is server-side.** Deleting the invite page or clearing browser history does not revoke anything; only revoking the link or deleting/disabling the client changes server-side access.
- **Share-link origin:** the **Python panel** derives the public origin from the HTTPS request (behind Caddy), so after a domain change open the panel on the new domain and press **Export** again. The **Go panel** takes the origin from **Settings → Share links → Public HTTPS URL**. Changing that URL changes the origin for new and re-issued links; the token stays the same, and the old host keeps working as long as requests to it reach the panel and the token is not revoked. For a retired or compromised origin, revoke the links. In both panels old links remain tied to the old host.
- **Direct links do not auto-update.** A raw `saturn://v1?...` link (the default in IP-only HTTP mode) is a snapshot of endpoint, pin, and key. Use a domain-backed `/s/<token>` invite link when you need stable updates.

### Other export formats

- **QR code** — generated locally in the browser by the Python panel and shown on the **Export** page and invitation page; the Go panel does not generate QR codes.
- **Direct `saturn://v1` link** — a single snapshot for manual import, CLI use, or HTTP mode.
- **TOML** — native client configuration file for `saturn-client --config`.

## Endpoint settings

The **Saturn** endpoint page keeps the four-tab `vpn.toml` layout for backwards compatibility and translates the supported settings into native `saturn-server` v1.0 `server.toml` and `devices.toml` files via `sync_saturn_configs()`:

1. **General** — listen address/port (`listen_udp`/`listen_tcp`) and private-network destination permission (`egress.allow_private`). Legacy fields (`ipv6_available`, `ping_enable`, `speedtest_enable`) are marked legacy and unused by `saturn-server` v1.0.
2. **Protocols** — protocol toggles (`http1`, `http2`, `quic`) mapped to `alpn_tcp` and `alpn_quic`; detailed per-protocol buffer/window fields are preserved in `vpn.toml` for legacy compatibility only.
3. **Network** — connection establishment and TCP/UDP idle timeouts (`egress.connect_timeout_ms`, `egress.idle_timeout_secs`), per-client and default HTTP/2 & HTTP/3 connection caps (mapped to `devices[].max_sessions`), credentials file (`devices_file`), and native outbound (`direct` or `socks5.address` → `egress.socks5_upstream`). Legacy fields (`tls_handshake_timeout_secs`, `client_listener_timeout_secs`, auth failure codes, `rules_file` / connection filters) are preserved in `vpn.toml` but not enforced by `saturn-server` v1.0.
4. **Services & advanced** — reverse-proxy decoy (`decoy` `mode = "proxy"` + `upstream`) and loopback metrics/admin listener (`[metrics] listen`, serving `/health`, `/stats`, and `/clients` without requiring legacy `http1` or `per_client_metrics` flags). Legacy `icmp`, `subscription`, and `rules.toml` connection filter entries are marked unused by `saturn-server` v1.0.

Every change shows a validated **TOML diff preview**, writes a backup before applying atomically, validates the generated `server.toml` with `saturn-server check-config`, restarts `saturn-endpoint.service` when active, and rolls back automatically if startup fails.

## TLS and certificates

Manage entry hostnames under **TLS & Certificates**:

- Generate a self-signed pair (the certificate is embedded in client exports so clients can pin it).
- Upload a PEM certificate chain and private key, or point to existing files readable by the service user.
- Issue publicly trusted endpoint certificates via **Certbot HTTP-01** on managed Caddy deployments (requires TCP 80). Renewals run through `saturn-acme.timer`, and a failure on one hostname does not block renewals for the others.
- A certificate change does not change the client's `/s/<token>` URL; clients receive the new pin/certificate on refresh.

## Xray routing and cascades

1. Open **Routing** and add outbounds: built-in `direct` (Freedom) and `block` (Blackhole), plus HTTP, SOCKS5, VLESS, VMess, Trojan, Shadowsocks, or **Saturn cascades** (upstream Saturn endpoints on local SOCKS5 ports).
2. Upload custom `.dat` geodata files with optional SHA-256 verification.
3. Define ordered rules:
   - Domains: `domain:example.org`, `full:app.example.org`, `regexp:...`, `geosite:category-ads-all`, `ext:custom.dat:group`
   - IP/CIDR: `203.0.113.0/24`, `geoip:private`, `ext:custom-ip.dat:group`
   - Ports: `80,443,1000-2000`
4. Validate the draft in Xray before applying.

## Backups and restore

Create manual or scheduled (daily/weekly) ZIP backups under **Backups**:

- Stored privately in `/var/lib/saturn/backups` with SHA-256 checksums.
- Automatic retention keeps the newest scheduled archives (7 by default).
- Browser restore accepts archives up to 64 MiB and requires the current admin password; restoring replaces managed files and rolls back if services fail to start.

> **Security note:** backup archives contain client credentials, share-link secrets, TLS private keys, and any configured TOTP secret. Store off-server copies encrypted.

## Updates and diagnostics

- `sudo saturn update` checks the latest stable release and rolls back if `saturn.service` or `saturn-endpoint.service` fails to start.
- `sudo saturn info` reprints the panel URL and sign-in file location.
- `journalctl -u saturn -n 100 --no-pager` and `journalctl -u saturn-endpoint -n 100 --no-pager` show panel and endpoint logs.
- The panel's diagnostics view summarizes panel, endpoint, Caddy, and Xray state without inventing session data when the endpoint has no per-client metrics.
