---
description: Install the primary Python saturn-panel with one command, configure managed HTTPS via Caddy or HTTP mode, and recover panel credentials.
---

# Panel Installation

`saturn-panel` is the primary Python control panel for Saturn. One command installs it as a `systemd` service, verifies the release archive checksum, and prepares your first connection.

## Requirements

- **OS:** Debian or Ubuntu, with `systemd` and Python 3.9+.
- **Architecture:** x86-64 is recommended and covered by the release CI build (`linux-x86_64`). ARM64 (aarch64) is supported by installing the `saturn-linux-aarch64-<tag>.tar.gz` archive; the release CI builds both `linux-x86_64` and `linux-aarch64`. For older releases, check the release assets for `saturn-linux-aarch64-*.tar.gz` before installing on ARM.
- **Domain (for HTTPS and stable links):** an A/AAAA record such as `panel.example.com` pointing to the server.
- **Ports:** TCP 80 and 443 for Caddy/ACME, plus TCP and UDP 8443 for the Saturn endpoint (the default when Caddy owns 443).
- **Access:** root or `sudo` on the server.

## Recommended install: one command with managed HTTPS

Open DNS for `panel.example.com`, allow inbound TCP 80/443 and TCP+UDP 8443, then run:

```bash
curl -fsSL -o /tmp/saturn-bootstrap.sh https://github.com/saturn-vpn/saturn-panel/releases/latest/download/bootstrap.sh
sudo bash /tmp/saturn-bootstrap.sh --domain panel.example.com
```

### What the installer does

1. Downloads the latest stable release archive and verifies its SHA-256 checksum.
2. Installs the panel under `/opt/saturn` and its runtime state under `/var/lib/saturn`.
3. Writes configuration to `/etc/saturn` and service defaults to `/etc/default/saturn`.
4. Enables and starts `saturn.service`; configures Caddy for managed HTTPS on the domain.
5. Creates the first Saturn node and the first client named `owner`.
6. Enables and starts `saturn-endpoint.service` on port 8443 and prints:
   - the panel URL (`https://panel.example.com/saturn/`);
   - the generated administrator username and password;
   - the invite link `https://panel.example.com/s/<token>` for `owner`.

Credentials are saved to `/root/saturn-signin.txt` with restricted permissions (`0600`). The panel is bound to `127.0.0.1:8080` behind Caddy.

Reprint the panel URL at any time:

```bash
sudo saturn info
```

### What you should see

Look for these keys and lines in the installer output (spacing and `<version>` depend on the release):

```text
saturn <version> is installed
Open in a browser:  https://panel.example.com/saturn/
Username:           admin
Password:           <generated password>
Saved to:           /root/saturn-signin.txt
First client:       owner
VPN address:        panel.example.com:8443
Invite link:        https://panel.example.com/s/<token>
Open in Saturn:     saturn://v1?sub=...
Open TCP 8443 and UDP 8443 in the cloud/host firewall.
```

The installer also reminds you to keep the invite link private and to revoke it in **Clients** if it leaks; `Later: sudo saturn info` reprints the panel address.

Open the panel URL and sign in. The dashboard shows the panel, Caddy, and Saturn endpoint readiness. The **Clients** table lists `owner` with status and actions, including **Export** and **Revoke invite link**; press **Export** to reveal the invite link and its QR code.

### If it didn't work

- **DNS / ACME:** Caddy can only obtain a certificate after the domain resolves to this server and TCP 80/443 are reachable from the internet. If issuance fails, fix DNS or firewall rules and run the install command again. Check `journalctl -u caddy` for certificate errors.
- **Port already in use:** the installer refuses ports below 1024 or ports already in use. Stop the conflicting service or choose another panel port with `--port <port>` (available in HTTP mode).
- **Certificate warning in the browser:** make sure you opened the `https://` URL printed by the installer, not `http://`, and that DNS is not pointing at another host.
- **Panel does not open:** confirm the cloud security group and host firewall allow TCP 80/443. See [Troubleshooting](#troubleshooting).
- **VPN does not connect:** open **TCP and UDP 8443**; port 443 belongs to Caddy.

## IP-only / HTTP mode (no domain)

```bash
curl -fsSL -o /tmp/saturn-bootstrap.sh https://github.com/saturn-vpn/saturn-panel/releases/latest/download/bootstrap.sh
sudo bash /tmp/saturn-bootstrap.sh
```

The installer starts the panel at `http://SERVER-IP:8080/saturn/`, creates the first node listening on **TCP/UDP 443** and the `owner` client, and prints a `Direct link: saturn://v1?...` instead of an invite link. Open **TCP 8080** for the panel and **TCP + UDP 443** for the VPN node. Use this mode for a quick test, a private network, or behind your own HTTPS reverse proxy.

> **Stable share links need HTTPS.** `https://<host>/s/<token>` links are designed for a domain-backed HTTPS origin: the browser invite page, `Open in Saturn` deep link, and JSON subscription refresh all depend on it. The installer prints `Stable one-click invite links need HTTPS: reinstall with --domain HOST.`, and with an `http://` panel the UI shows "HTTPS required for one-click links" and only offers the direct link. Use the direct `saturn://v1` link instead and expect to reissue it when the endpoint address, key, or certificate changes.

## Access modes

| Flag | Bind address | Use case |
| --- | --- | --- |
| *(default)* | `0.0.0.0:8080` | Plain HTTP on the server IP; override with `--port 8088` |
| `--domain HOST` | `127.0.0.1:8080` behind Caddy | Managed HTTPS with Caddy; auto-creates the first node, `owner` client, and invite link |
| `--local` | `127.0.0.1:8080` | SSH-only access: `ssh -L 8080:127.0.0.1:8080 USER@SERVER` |
| `--external-proxy` | `127.0.0.1:8080` | Keep an existing HTTPS proxy; forward the full panel path and set `X-Forwarded-For` / `X-Forwarded-Proto` |

Re-running the installer preserves the existing endpoint configuration, administrator account, routing settings, and uploaded data.

## Install from source

```bash
sudo bash install.sh --source "$PWD" --domain panel.example.com
```

Add `--domain panel.example.com` for managed HTTPS, or omit it for the IP-only HTTP mode. Use `--local` for a loopback-only panel over SSH.

## Files, services, and paths

| Path or unit | Purpose |
| --- | --- |
| `/opt/saturn` | Application files and Python virtual environment |
| `/etc/saturn` | Endpoint configuration, TLS material, client credentials, Xray settings |
| `/var/lib/saturn` | Panel state, SQLite metrics, activity log, backups, ACME certificates |
| `/root/saturn-signin.txt` | Initial panel URL and administrator credentials (`0600`) |
| `/etc/default/saturn` | Panel bind address and port (`SATURN_BIND`, `SATURN_PORT`) |
| `saturn.service` | Python panel |
| `saturn-endpoint.service` | Saturn VPN endpoint |
| `saturn-acme.timer` | Certificate renewal checks for panel-managed VPN hostnames |

Useful service commands:

```bash
sudo systemctl status saturn.service saturn-endpoint.service
sudo journalctl -u saturn.service -n 100 --no-pager
sudo journalctl -u saturn-endpoint.service -n 100 --no-pager
```

## Password and access recovery

If you lose the password, TOTP authenticator, or get locked out by the IP allowlist, run from the server console:

```bash
sudo -u saturn env SATURN_STATE=/var/lib/saturn \
  /opt/saturn/venv/bin/python /opt/saturn/app.py --reset-login --clear-totp --clear-allowlist
```

Add `--path /saturn` to reset the custom panel path as well.

## Updating and rollback

```bash
saturn version
sudo saturn update
sudo saturn update --version <YY.MM.DD>
```

The release workflow publishes date-tagged versions (`YY.MM.DD`). Use the tag shown on the [saturn-panel Releases page](https://github.com/saturn-vpn/saturn-panel/releases) for `--version`.

If an update fails to start `saturn.service` or `saturn-endpoint.service`, the updater restores the previous application files and restarts the services. Manual recovery:

```bash
sudo saturn recover
sudo saturn info
journalctl -u saturn -n 50 --no-pager
```

`sudo saturn recover` without a directory uses the newest `/var/tmp/saturn-recovery.*` copy. Older releases cannot be installed over a newer one.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| DNS / ACME failure | `dig +short panel.example.com` must return the server IP; TCP 80/443 must be open end to end; `journalctl -u caddy` |
| Panel unreachable | Security group and host firewall allow TCP 80/443 (HTTPS) or 8080 (HTTP mode) |
| VPN connects from one network but not another | UDP 8443 may be filtered; the client falls back to TCP/TLS H2 on 8443, so TCP 8443 must also be open |
| `saturn-endpoint.service` restarts repeatedly | `journalctl -u saturn-endpoint -n 100 --no-pager`; check for port conflicts and certificate paths |
| Invite link says not found | The client was deleted or its link revoked; press **Export** in **Clients** to create a new link |
| Invite link returns 403 | The client is disabled; re-enable it |
| Need to move the panel to a new domain | The Python panel derives the origin from the HTTPS request (behind Caddy). Open the panel on the new domain and press **Export** again; old links stay bound to the old host. For the Go panel, change **Settings → Share links → Public HTTPS URL**; read more in [Operations & Routing](/panel/operations#share-links-and-revocation). |

See [Operations & Routing](/panel/operations) for client/link lifecycle, TLS, routing, and backups.
