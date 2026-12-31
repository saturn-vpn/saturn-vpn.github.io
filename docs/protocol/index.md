---
description: Overview of SATURN v1.0.1 — a Rust VPN protocol with QUIC/HTTP3 and TCP/TLS 1.3 fallback, TLS-bound Ed25519 identity, decoy responders, and TUN.
---

# SATURN Protocol Overview

**SATURN** (`v1.0.1`, [`saturn-vpn/saturn`](https://github.com/saturn-vpn/saturn)) is an open-source, self-contained encrypted VPN transport protocol and node implementation written in **Rust**. It combines **QUIC/HTTP3** over UDP with a **TCP/TLS 1.3** fallback (`h2`/`http/1.1` ALPN, `TCP_AUTH_PREFACE` + binary `MuxFrame`), **TLS 1.3 channel-bound Ed25519** device identity, active-probe decoys, and a user-space TUN stack.

## Design goals

- **Standard cryptography only** — `quinn` + `rustls` (`ring`) for QUIC v1/TLS 1.3 and `ed25519-dalek` for device identity; no custom ciphers.
- **Dual transport** — QUIC/H3 is primary; TCP/TLS 1.3 (`MuxFrame` multiplexing with `h2`/`http/1.1` ALPN) carries the same protocol when UDP is blocked, on the same endpoint.
- **Zero-trust device identity** — every client connection authenticates with a per-device Ed25519 signature bound to the TLS 1.3 exporter value.
- **Stealth defaults** — browser-like ALPN (`h3`/`saturn/1`, `h2`/`http/1.1`), active-probe HTTP/1.1/H2/H3 decoy responders, and random handshake padding.
- **Full tunnel surface** — local SOCKS5 (TCP + UDP ASSOCIATE), HTTP CONNECT, upstream SOCKS5 forwarding, and a `smoltcp` TUN stack for Wintun (Windows) and `tun_fd` (Unix).
- **Safe defaults** — default-on SSRF egress ACL blocks private, loopback, link-local, CGNAT, ULA, `0.0.0.0/8`, and IPv4-mapped restricted targets unless `--allow-private` is passed.

## Workspace crates

| Crate | Purpose |
| --- | --- |
| `crates/saturn-core` | Wire codecs, `saturn-auth-v2` TLS-bound transcript, one-use `EnrollmentGrant`, device policy and accounting, `saturn://v1` URI codec, TCP/TLS mux frames, IPv4/IPv6 CIDR math |
| `crates/saturn-node` | QUIC/H3 + TCP/TLS H2 server and client, decoy responders, handshake padding, BBR congestion control, SOCKS5/HTTP CONNECT proxy, TUN stack, loopback admin API, `saturn-server` and `saturn-client` |
| `crates/saturn-ffi` | C-ABI (`saturn_ffi.h`) and Android JNI bindings (`org.saturn.core.SaturnClient`) for embedding the engine in native clients |

## What works in v1.0.1

- QUIC/HTTP3 and TCP/TLS H2 fallback transports with client `transport = auto|quic|tcp`
- TLS 1.3 channel-bound mutual auth (`EXPORTER-saturn-auth-v1`) on Stream 0, bounded replay cache, and consumed `EnrollmentGrant` tracking
- RFC 1928 SOCKS5 proxy (TCP + UDP ASSOCIATE, IPv4/IPv6/domain), HTTP CONNECT, and optional upstream SOCKS5 forwarding
- User-space `smoltcp` TUN stack (Wintun on Windows, `tun_fd` on Unix) with DNS handling
- Server-side SSRF egress ACL (`--allow-private` opt-out), device quotas, expiry, and session limits
- Active-probe HTTP/1.1, HTTP/2, and HTTP/3 decoy responder; random handshake padding; stealth toggles
- Loopback admin API: `/health`, `/stats`, `/clients`, `/reload`; `SIGHUP` device reload on Unix
- `saturn://v1` URI codec and the stable HTTPS share-link flow (`/s/<token>`) used by the panels and clients

Read the [Wire Specification](/protocol/specification) for message and frame details, or follow the [CLI & Deployment Guide](/protocol/cli-guide) to run a node. The full repository specification is in [`docs/SPEC.md`](https://github.com/saturn-vpn/saturn/blob/main/docs/SPEC.md).
