---
description: Security architecture of Saturn across TLS 1.3 channel-bound Ed25519 auth, SSRF egress ACLs, revocable share links, panel hardening, and OS secret vaults.
---

# Security Model

Security across **Saturn** relies on standard cryptographic primitives, least-privilege OS boundaries, explicit share-link lifecycle controls, and fail-closed defaults.

## Protocol security (`saturn` v1.0.1)

- **Standard TLS 1.3 + QUIC v1:** `quinn` and `rustls` with the `ring` provider. No custom ciphers or home-grown key exchange.
- **TLS 1.3 channel binding:** `saturn-auth-v2` binds every Ed25519 `AuthRequest` signature to RFC 8446 §7.5 `export_keying_material(label="EXPORTER-saturn-auth-v1", context="")`, preventing credential relay across TLS sessions.
- **Replay and cache-poisoning defense:** clients send a CSPRNG 16-byte `session_nonce` per handshake. The server enforces clock-skew bounds (`max_skew_ms`, default 120 s) and verifies the signature (and grant validity/version/skew) before inserting `(device_pubkey, session_nonce)` into its bounded per-device replay cache. Consumed one-use `EnrollmentGrant` nonces are retained until expiry, and re-enrollment never overwrites an existing device policy.
- **Strict auth gating:** unauthenticated connections cannot send datagrams or open proxy streams; rejection emits `AuthReject` and closes the connection with application error code `0x1001` (or serves a stealth decoy response in stealth mode).
- **SSRF egress ACL:** by default, `saturn-server` refuses proxied connections (including over `socks5_upstream`) to loopback, RFC 1918 private, CGNAT (`100.64.0.0/10`), link-local, ULA (`fc00::/7`), `0.0.0.0/8`/unspecified, broadcast, multicast, and IPv4-mapped restricted IPv6 addresses. `--allow-private` disables this for local testing only.
- **Secret input:** both CLIs accept key files or environment variables (`SATURN_SERVER_KEY`, `SATURN_DEVICE_KEY`) so private keys do not need to appear in process arguments. The admin API listens on loopback by default; if `[metrics] auth_token` is set, all routes except `/health` require a Bearer token.
- **Stealth defaults:** browser-like ALPN and decoy responders are enabled by default; `--no-stealth` turns them off for debugging.

## Share-link security

A share link `https://<host>/s/<token>` is a bearer credential:

- **Transport:** serve links only over HTTPS with a valid certificate. IP-only HTTP mode issues direct `saturn://v1` links and is not suitable for durable share links.
- **Tokens:** treat `<token>` like a password. Do not put tokens in query strings, logs, analytics, screenshots, or public issue reports. The panel does not log full tokens and serves invite/subscription responses with `Cache-Control: no-store` and `Referrer-Policy: no-referrer`.
- **Invite page:** load no third-party scripts, fonts, or images; the Python panel renders QR codes locally as data URIs.
- **Browser vs client:** the same URL returns HTML to a browser and subscription JSON only when the request asks for `Accept: application/json`. Admin endpoints remain behind the panel session/CSRF or API-token checks and never share the `/s/<token>` route.
- **Revocation:** disabling a client returns `403`; revoking or deleting a client invalidates the token (`404`, with `401`/`410` also treated as revoked by clients). Revocation must be enforced on the server; deleting a local page or browser history is not revocation.
- **Rotation:** rotating a transport password or certificate keeps the URL and updates the next subscription response. If the token itself leaks, revoke the link and issue a new one.
- **Client handling:** Saturn clients store profile secrets in the OS vault, require HTTPS for subscription URLs, do not auto-follow redirects, and show a revoked state that blocks connection. During a temporary network failure they keep the cached profile rather than disabling access.

## Panel security (`saturn-panel`)

- **Authentication and sessions:** password hashing, optional TOTP 2FA with single-use code tracking (toggling TOTP invalidates sessions), 12-hour sessions, CSRF tokens on state changes, and bounded per-IP login rate limiting.
- **HTTP hardening:** strict Content Security Policy (`img-src 'self' data:`), HSTS under HTTPS, `Secure` session cookies under HTTPS, `X-Content-Type-Options: nosniff`, and validated IP allowlists.
- **Installer and privilege separation:** initial credentials are written to `/root/saturn-signin.txt` under `umask 077`; the panel runs as `saturn.service` behind Caddy, the endpoint as `saturn-endpoint.service`; backups live under `/var/lib/saturn/backups` with private permissions.
- **Path confinement:** `--logfile` is restricted to `/var/lib/saturn/logs`, and ACME renewal isolates per-host certificate errors so one bad domain never blocks other renewals.
- **Go panel:** admin UI listens on loopback, named API tokens are read-only by default and revocable, client-management actions require an explicit token permission, and generated `server.toml` defaults `egress.allow_private = false`.

## Client secret storage

| Platform | Protection | Notes |
| --- | --- | --- |
| Windows | DPAPI (`CRYPTPROTECT_UI_FORBIDDEN`) | Current-user scope, fail-closed without plaintext downgrade, buffer zeroing; single-instance pipe restricted to the user SID. `SATURN_HOME` / `SATURN_INSTANCE` isolate test profiles. |
| macOS | Keychain Services (AES-256-GCM envelope key) | Secrets passed via `security -i` stdin, never `-w` argv; user-session keychain preserved across elevated TUN relaunch (`SATURN_HOME` preserved). |
| Android | Android Keystore (`AndroidKeyStore`) | Hardware-backed where available; AES-256-GCM key-encryption key wraps a persistent master key (fail-closed) and encrypts persisted Always-On tunnel config. VPN passwords are stripped from reconnect metadata and cleared on stop/revoke. |
| iOS | Keychain Sharing (`SecKeyChain`) | `AfterFirstUnlockThisDeviceOnly`, shared with the tunnel extension via Team ID-prefixed keychain access groups; persistent Simulator vault fallback for unsigned Simulator builds. |

## Supply chain and integrity

- SATURN release archives are built by CI per tag as `saturn-<slug>-<tag>.tar.gz` with a `SHA256SUMS.txt`; clients verify pinned SHA-256 digests before running or extracting downloaded engines.
- Android release builds are signed from repository secrets and verified with `apksigner verify` before upload.
- Release workflows use least-privilege permissions (`contents: read` for build/test jobs; `contents: write` only in isolated release jobs).
- Documentation and installer commands target the `saturn-vpn` organization; verify the host in every download URL.

## Reporting vulnerabilities

Please **do not** disclose security vulnerabilities in public issues. Follow the private disclosure instructions in [SECURITY.md](https://github.com/saturn-vpn/.github/blob/main/SECURITY.md). Include the affected component and version, reproduction steps, and impact; redact real share links, keys, and tokens.
