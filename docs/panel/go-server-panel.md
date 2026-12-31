---
description: Install and operate saturn-server-panel, the zero-dependency Go multi-inbound control panel with isolated endpoints, API tokens, and share links.
---

# Go Server Panel (`saturn-server-panel`)

`saturn-server-panel` is an independent, zero-dependency Go control panel in [`saturn-vpn/saturn-panel`](https://github.com/saturn-vpn/saturn-panel) under `saturn-server-panel/`. It uses only the Go standard library, embeds its web UI into one static binary, and isolates each **Inbound** as its own Saturn endpoint process and certificate bundle.

The Python panel is the primary "one command, first node and owner client" installer. The Go panel is the compact alternative when you need multiple isolated inbounds or a minimal footprint.

<div class="screenshot-grid-wide">
  <img src="/images/go-panel-overview.png" alt="Saturn Go server panel overview screen showing server resources and inbounds summary" />
</div>

## Install and first login

### One command (fresh server)

Requirements:

- Linux on `x86_64` (`amd64`) or `aarch64` (`arm64`) with a running `systemd`.
- Root access (`sudo`) and standard tools: `bash`, `curl`, `tar`, `xz`, `sha256sum`, `ss`, `runuser`, `useradd`/`groupdel`, `flock`, `awk`, `grep`.
- Outbound HTTPS access to `github.com` to download the panel archive, the SATURN Endpoint archive, and their checksums.
- No domain, certificate, or reverse proxy is needed for the admin panel itself: it listens on loopback only.

```bash
curl -fsSL -o /tmp/saturn-server-panel-install.sh \
  https://github.com/saturn-vpn/saturn-panel/releases/latest/download/saturn-server-panel-install.sh
sudo bash /tmp/saturn-server-panel-install.sh
```

What the installer does:

1. Downloads `saturn-linux-<arch>.tar.xz` and its adjacent `.sha256` file from the latest `saturn-panel` release, verifies the panel archive checksum, extracts the `saturn` binary, and checks that it runs.
2. Downloads `SHA256SUMS.txt` and `saturn-linux-<arch>-v1.0.1.tar.gz` from the [`saturn-vpn/saturn` `v1.0.1` release](https://github.com/saturn-vpn/saturn/releases/tag/v1.0.1) (`x86_64` or `aarch64`), verifies the checksum from `SHA256SUMS.txt`, extracts `saturn-server`, and checks that it runs. The SATURN Endpoint archive must be published in that `v1.0.1` release with a matching entry in `SHA256SUMS.txt`; if the entry for the current architecture is missing, the installer stops and lists the available assets.
3. Creates the unprivileged `saturn-server-panel` system user, installs `/opt/saturn-server-panel/{saturn,saturn-server}`, the `saturn-server-panel.service` systemd unit, and the `/usr/local/bin/saturn` CLI symlink; picks a free loopback port in `8080–8180`; initializes `/var/lib/saturn-server-panel`.
4. Starts the service and waits until `http://127.0.0.1:<port>/login` responds and the service is active. If a fresh install fails, it removes the unit, symlink, files, state, and system user/group it created.

> **Choose one panel per server.** Both the Python and Go panels install `/usr/local/bin/saturn`; the Go installer refuses to continue if that path belongs to another installation. Do not install both panels on the same server.

### Local panel archive

```bash
sudo bash install.sh /path/to/saturn-linux-amd64.tar.xz
```

The archive must be named `saturn-linux-<arch>.tar.xz` and have an adjacent `.sha256` file; when running from the `saturn-panel` repository the script is `saturn-server-panel/scripts/install.sh`. The SATURN Endpoint is still downloaded and verified from its `v1.0.1` GitHub release as described above.

### What you should see

The installer prints the loopback URL, an SSH tunnel command, the sign-in file path, the fresh credentials, and the next steps:

```text
Saturn Server Panel is running locally at http://127.0.0.1:<port>
SSH tunnel: ssh -L <port>:127.0.0.1:<port> USER@SERVER
Sign-in file (root only): /etc/saturn-server-panel/sign-in  (sudo cat /etc/saturn-server-panel/sign-in)

<initial administrator credentials>

Next: open the panel through the SSH tunnel, then Settings -> Share links -> Public HTTPS URL,
create an Inbound and a client, and use "Share link".
The admin panel listens on 127.0.0.1 only. A public TLS reverse proxy for https://.../s/<token>
is left to the server owner and is not configured by this installer.
CLI: saturn version
```

After installation:

- the admin UI listens on **loopback** (`127.0.0.1:<port>`) by design; the chosen port is stored in `/etc/saturn-server-panel/port`;
- the service runs as `saturn-server-panel.service`; state and backups live under `/var/lib/saturn-server-panel`;
- initial sign-in credentials are written to `/etc/saturn-server-panel/sign-in` (root-only): `sudo cat /etc/saturn-server-panel/sign-in`;
- **a public TLS reverse proxy for `/s/<token>` is the server owner's responsibility** — the installer does not configure Caddy, certificates, or DNS; see [Stable share links and Public HTTPS URL](#stable-share-links-and-public-https-url).

### Open the admin UI through an SSH tunnel

Do not expose the admin port publicly. From your computer:

```bash
ssh -L 8080:127.0.0.1:8080 USER@SERVER
# then open the URL printed by the installer locally (for example http://127.0.0.1:8080/)
```

Replace `8080` with the actual loopback port printed by the installer. If a release changes these paths, the installed systemd unit (`systemctl cat saturn-server-panel`) and the repository README are authoritative.

## Stable share links and Public HTTPS URL

Direct `saturn://v1?...` links work without any share-link configuration, but they are snapshots and do not update when the endpoint changes.

To issue stable share links, open **Settings → Share links → Public HTTPS URL**, enter the public HTTPS origin that serves this panel's public share routes, for example:

```text
https://vpn.example.com
```

and click **Save public URL**. Only the origin is accepted: `https://` with no path, query, fragment or credentials, and not loopback/`localhost`. Without it, the **Share link** action shows `Set public HTTPS URL in Settings`, share-link API issuance returns `409`, and the direct `saturn://` link remains available.

Requirements and behavior:

- The public origin must route `/s/<token>` to the panel. Keep the admin UI on loopback; expose only what clients need.
- The generated link is `https://vpn.example.com/s/<token>`. A browser receives a self-contained invitation page with **Open in Saturn** and a copy button (the Go panel does not generate QR codes); a Saturn client sending `Accept: application/json` receives the JSON subscription (`version: 1`).
- In each Inbound's client row, use **Share link** to display and copy the link and **Revoke share link** to invalidate it. Repeat requests return the same link.
- Changing the endpoint address, transport password, or certificate does not change the link. Rotating the client password changes `device_key` in the JSON document but keeps the token; clients refresh in place.
- **Changing Public HTTPS URL** changes the origin for new and re-issued links. The token itself stays the same, and the old host keeps working as long as requests to it reach the panel and the token is not revoked. For a retired or compromised origin, revoke the links.
- Disabled, expired, or over-quota clients and disabled Inbounds return `403`; a stopped Endpoint or an unset/cleared Public HTTPS URL returns `409`; unknown, malformed, revoked, or deleted tokens return `404`. Saturn clients treat `401`, `403`, `404`, and `410` as revoked and block connection; `409` is a temporary error, so they keep the cached profile.

### What you should see

- After saving a valid Public HTTPS URL, **Share link** in a client row displays `https://<public-host>/s/<token>`.
- Opening the link in a browser shows the Saturn invitation page; opening it in a Saturn client imports or refreshes the profile and offers one **Connect** button.
- After changing Public HTTPS URL, new and re-issued links use the new origin while the token stays the same; the old host continues to work while requests reach the panel and the token is not revoked.

### If it didn't work

- **Share link shows `Set public HTTPS URL in Settings`:** configure **Settings → Share links → Public HTTPS URL** and click **Save public URL** first.
- **Link does not open in the browser:** confirm DNS points at the public host, HTTPS is valid end to end, and `/s/` is routed to the panel rather than to a static site.
- **An old hostname stopped working after the change:** the old origin is only reachable while its DNS/HTTPS still reaches this panel. Re-issue the link from the new origin; for a retired or compromised origin revoke the old link.
- **App says revoked:** check the client status (disabled/expired/over-quota returns `403`, missing/deleted/revoked returns `404`); a stopped Endpoint returns `409` and is retried later. Issue a new link if the token was revoked.
- **Admin UI unreachable after install:** use the SSH tunnel above; do not open the loopback admin port in the cloud firewall. `systemctl status saturn-server-panel` and `journalctl -u saturn-server-panel` show startup errors.

## Features

- **Isolated multi-inbound architecture:** each Inbound has its own endpoint process, certificate bundle, credentials, and port.
- **Client management:** create, edit, bulk enable/disable/delete, quotas, expiry, tags, password rotation, direct `saturn://v1` export, and stable `/s/<token>` share links with a Public HTTPS URL configured under **Settings → Share links**.
- **Client self-service portal (`/client`):** when enabled, clients sign in with their VPN credentials to view status, quota, and usage and copy their own link.
- **Security:** password hashing, TOTP 2FA, IP allowlist, HSTS under TLS, bounded login throttling, audit log, and revocable API tokens.
- **Backups:** online/offline snapshots with SHA-256 verification and scheduled retention.

## Administrative API

Create named, revocable bearer tokens under **Settings → API tokens**. Tokens are read-only by default; grant client-management permission explicitly to create/edit clients or export links. Send the token in `Authorization: Bearer <token>` over HTTPS or through an SSH tunnel to the loopback listener.

The API covers inbounds, clients, connection-link export, share-link issue/revocation, usage totals, and host metrics. Issuing a share link requires **Settings → Share links → Public HTTPS URL** to be configured; otherwise that API call returns `409`. The exact routes, permissions, and JSON schemas live in [`saturn-server-panel/API.md`](https://github.com/saturn-vpn/saturn-panel/blob/main/saturn-server-panel/API.md); that file is the source of truth for API clients. Public share routes (`/s/<token>`) do not require an API token.

Invalid or revoked API tokens return `401`; missing permissions return `403`; missing resources return `404`. Error bodies use `{"error":"..."}`. Treat exported connection links and API tokens as credentials.

## CLI recovery and backup commands

```bash
# Reset password, clear TOTP and IP allowlist
sudo systemctl stop saturn-server-panel
sudo -u saturn-server-panel saturn reset-password -state /var/lib/saturn-server-panel
sudo systemctl start saturn-server-panel

# Offline backups
saturn backup -state /path/to/stopped-state -archive /private/path/panel.backup
saturn verify-backup -archive /private/path/panel.backup
saturn restore-backup -state /path/to/new-state -archive /private/path/panel.backup
```

## Building from source

```bash
cd saturn-server-panel
gofmt -l .
go vet ./...
go test -race ./...
CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o saturn .
```

Add `-X main.version=<version>` to the linker flags only when you need to stamp a build identifier. See the repository README and `API.md` for current flags and endpoints.
