---
description: Step-by-step guide to generating server and device keys, configuring server.toml and devices.toml, and running saturn-server and saturn-client.
---

# CLI & Deployment Guide

`saturn-server` and `saturn-client` are the reference Rust binaries for **SATURN v1.0.1**. Download a release archive from the [saturn Releases page](https://github.com/saturn-vpn/saturn/releases/latest), verify its SHA-256 against the release's `SHA256SUMS.txt`, and extract it. Archives are named `saturn-<slug>-<tag>.tar.gz` (`linux-x86_64`, `linux-aarch64`, `windows-x86_64`, `macos-universal`).

The examples below run on one host. A device must be listed in `devices.toml` **before** it can connect; `saturn-server export --device <name>` only labels the exported link and does not enroll the device.

## 1. Generate keys and enroll a device

```bash
./saturn-server keygen --out server.key
./saturn-client --generate-device
```

`saturn-server keygen` writes the server's 32-byte hex secret key to `server.key` (`0600` on Unix). `saturn-client --generate-device` prints a device key pair; save the private key in `device.key` (`chmod 600 device.key`) and put the **public** key in `devices.toml`:

```toml
# devices.toml
[[devices]]
name = "alice"
public_key = "<device-pub from saturn-client --generate-device>"
enabled = true
```

Additional device policy fields are optional: `max_sessions`, `quota_bytes`, and `expires_at_ms`. A device can also be disabled with `enabled = false`.

## 2. Configure `server.toml`

```toml
listen_udp = "0.0.0.0:4433"
listen_tcp = "0.0.0.0:4433"   # optional; defaults to listen_udp
stealth = true
devices_file = "devices.toml"

[tls]
server_key_file = "server.key"
sni = "vpn.example.com"
cert_out = "server-cert.der"

[metrics]
listen = "127.0.0.1:1987"
# auth_token = "<long-random-token>"
```

Relative paths are resolved from the directory containing `server.toml`. Use port 443 or 8443 in production; open **both TCP and UDP** on that port.

## 3. Validate and start the server

```bash
./saturn-server check-config --config server.toml
# ok: 1 device(s), stealth=true

./saturn-server --config server.toml
```

The server prints:

- `server pubkey` and `tls cert sha256` — useful for pinning and diagnostics;
- `enrolled devices: <n>`;
- QUIC and TCP/TLS listen addresses;
- `saturn-server admin API listening on http://127.0.0.1:<port>` when metrics are enabled.

For local tests that need to proxy to private targets only, add `--allow-private`. Never use that flag on an internet-facing server.

## 4. Export a client link

```bash
./saturn-server export \
  --config server.toml \
  --device alice \
  --address vpn.example.com:4433
```

The output is a canonical `saturn://v1?...` link with the endpoint, SNI, certificate pin, transport, stealth, and padding settings. `alice` is already enrolled through `devices.toml`, so the device key in `device.key` can authenticate.

- `--format toml` prints a client TOML template instead of a URI.
- `--device-key <64-hex>` embeds the device private key into the exported URI; use it only for one-string test imports, since shell arguments can persist in history. The default export omits the key.

## 5. Run the client

```bash
./saturn-client \
  --uri '<saturn://v1?... output of export>' \
  --device-key-file device.key \
  --listen 127.0.0.1:1080
```

Test the local SOCKS5 listener:

```bash
curl --socks5-hostname 127.0.0.1:1080 https://ifconfig.me
```

For supervised or production use, save the client configuration as `client.toml` (or JSON) and run `saturn-client --config client.toml --events json --stdin-shutdown`. Add the device key file under `[server]` as `device_key_file = "device.key"`, or pass `--device-key-file device.key`.

## Configuration summary

### Server config (`server.toml`)

| Section / key | Default | Purpose |
| --- | --- | --- |
| `listen_udp` | `0.0.0.0:443` | QUIC/H3 listen address |
| `listen_tcp` | same as `listen_udp` | TCP/TLS H2 fallback listen address |
| `stealth` | `true` | Browser-like ALPN and decoy responder |
| `alpn_quic` / `alpn_tcp` | `["h3","saturn/1"]` / `["h2","http/1.1"]` | ALPN lists |
| `devices_file` | — | TOML file with `[[devices]]` entries, relative to `server.toml` |
| `devices` | `[]` | Inline device entries |
| `[tls]` `server_key_file`, `sni`, `cert_out` | — | Deterministic self-signed certificate from the server key |
| `[tls]` `cert_path`, `key_path` | — | Use an existing PEM certificate and key instead |
| `[egress]` `allow_private` | `false` | Disable SSRF egress ACL (testing only) |
| `[egress]` `socks5_upstream` | — | Forward egress through an upstream SOCKS5 proxy |
| `[egress]` `max_connections`, `connect_timeout_ms`, `idle_timeout_secs`, `max_skew_ms` | `2048`, `10000`, `60`, `120000` | Limits and timeouts |
| `[decoy]` `mode`, `server_header`, `status_code`, `body` | `static`, `nginx`, `200` | Active-probe response |
| `[metrics]` `listen`, `auth_token` | — | Loopback admin API and optional Bearer token |

### Client config (`client.toml`)

| Section / key | Purpose |
| --- | --- |
| `[server]` `addresses`, `sni`, `pin_sha256` / `pin_cert_file`, `use_webpki` | Endpoint, SNI, and certificate validation |
| `[server]` `device_key_file` / `device_key`, `enroll_grant` | Device identity or one-use enrollment |
| `[server]` `transport`, `stealth`, `padding`, `keepalive_secs`, `idle_timeout_secs` | Transport behavior |
| `[listener.socks]` `enabled`, `listen`, `enable_udp` | Local SOCKS5 listener (default `127.0.0.1:1080`) |
| `[listener.http]` `enabled`, `listen` | Local HTTP CONNECT listener |
| `[listener.tun]` `enabled`, `device_name`, `mtu`, `ipv4`, `ipv6`, `dns`, `included_routes`, `excluded_routes`, `kill_switch` | TUN mode |
| `[telemetry]` `events`, `stats_interval_ms`, `stdin_shutdown` | `text`/`json` telemetry and stdin shutdown control |

## CLI flags

| Binary | Flag | Purpose |
| --- | --- | --- |
| `saturn-server` | `--config <path>` | Run from a TOML server configuration |
| `saturn-server` | `keygen [--out <server.key>]` | Generate a server Ed25519 key pair |
| `saturn-server` | `check-config --config <path>` | Validate config, listen address, and devices file |
| `saturn-server` | `export --config <path> --device <name> [--address <host:port>] [--device-key <hex>] [--format uri\|toml]` | Export a client `saturn://v1` link or TOML template |
| `saturn-server` | `--listen`, `--cert-out`, `--device-pub <hex>` (repeatable), `--server-key-file`, `--allow-private`, `--no-stealth`, `--metrics`, `--max-connections` | Legacy/no-config operation |
| `saturn-client` | `--generate-device` | Generate a device Ed25519 key pair and exit |
| `saturn-client` | `--config <toml\|json>` | Load a client config |
| `saturn-client` | `--uri <saturn://v1?...>` | Build a client config from a URI |
| `saturn-client` | `--server <host:port>`, `--sni <name>`, `--pin-sha256 <hex>`, `--pin-file <path>`, `--transport <auto\|quic\|tcp>` | Override endpoint or transport |
| `saturn-client` | `--device-key-file <path>`, `--device-key <hex>` | Supply the device private key |
| `saturn-client` | `--listen <addr:port>`, `--events <text\|json>`, `--stdin-shutdown` | Local SOCKS5 listener, telemetry, supervised shutdown |
| Both | `--version`, `--help` | Print version (`1.0.1`) or usage |

## Admin API and live reload

Enable the loopback admin API via `[metrics] listen = "127.0.0.1:1987"` or `--metrics 127.0.0.1:1987`:

```bash
curl http://127.0.0.1:1987/health
curl http://127.0.0.1:1987/stats
curl http://127.0.0.1:1987/clients
curl -X POST http://127.0.0.1:1987/reload
```

If `[metrics] auth_token` is configured, send `Authorization: Bearer <token>` on all routes except `/health`. `POST /reload` re-reads `server.toml` and its devices file and returns `501` if the server was started without `--config`. On Unix, `SIGHUP` performs a device reload as well.

## systemd example

```ini
[Unit]
Description=SATURN v1.0 Server
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=saturn
Group=saturn
ExecStart=/usr/local/bin/saturn-server --config /etc/saturn/server.toml
Restart=on-failure
RestartSec=3
NoNewPrivileges=true
ProtectSystem=strict
ReadWritePaths=/etc/saturn
ProtectHome=true

[Install]
WantedBy=multi-user.target
```

Allow **TCP and UDP** on the configured port (for example `4433` in local tests or `8443` behind the panel's Caddy). On Unix, `saturn-server` handles `SIGTERM` cleanly by calling `endpoint.wait_idle()` before exit.
