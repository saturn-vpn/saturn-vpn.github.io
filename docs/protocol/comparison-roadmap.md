---
description: How SATURN v1.0.1 compares with WireGuard, Shadowsocks, and VLESS across transport, stealth, authentication, and completed milestones.
---

# Comparison & Roadmap

## Protocol comparison

| Property | SATURN (`v1.0.1`) | WireGuard | Shadowsocks / VLESS |
| --- | --- | --- | --- |
| Primary transport | QUIC/HTTP3 over UDP + TCP/TLS 1.3 fallback (`h2`/`http/1.1` ALPN, `MuxFrame`) | Raw UDP (Noise_IK) | TCP/UDP/WS/gRPC/XHTTP |
| Authentication | TLS 1.3 channel-bound Ed25519 + one-use enrollment grants + device policy | Static Curve25519 keys | PSK / UUID |
| Replay protection | Bounded nonce cache + clock skew + consumed grant tracking | Anti-replay window | AEAD salt/timestamp |
| Browser/HTTPS look | Browser-like ALPN (`h3`/`h2`) + active-probe HTTP/1.1/H2/H3 decoy responder | Distinctive UDP header | Configurable TLS/REALITY |
| Client proxy surface | SOCKS5 TCP/UDP ASSOCIATE, HTTP CONNECT, TUN (Wintun / `tun_fd`) | OS routing / external tools | Client-dependent |
| Egress SSRF ACL | Default-on (`--allow-private` opt-out) | OS routing | Policy config |
| Language / runtime | Rust (`quinn`, `rustls`/`ring`) | Kernel / Go / Rust | Go / Rust |

## What SATURN borrows

| Protocol | Strong side | What SATURN adopts |
| --- | --- | --- |
| WireGuard | Compact handshake identity, roaming, small state | Per-device identity, compact session state |
| QUIC / HTTP3 | TLS 1.3, multiplexed streams, connection migration | QUIC v1 transport and stream multiplexing; H3 browser-like ALPN |
| Shadowsocks / VMess | Flexible framing, practical censorship circumvention | Low-overhead datagram framing, stealth options |
| VLESS / Trojan / Xray | TLS camouflage, routing/fallback | TLS 1.3 camouflage and decoy fallback behavior |
| Hysteria / TUIC | UDP/QUIC transport with congestion control | QUIC datagram transport with BBR |
| Tailscale / Nebula | Easy device auth, identity-based networking | Per-device keys and simple share-link onboarding |

SATURN deliberately does not invent the cryptographic handshake, AEAD, key exchange, or TLS layer; it reuses standardized primitives so the review surface stays small.

## Roadmap status

All milestones through **v1.0.1** are complete. There are no committed future versions; follow the [issue tracker](https://github.com/saturn-vpn/saturn/issues) for new work.

| Milestone | Deliverable | Status |
| --- | --- | --- |
| M0 | Protocol specification, architecture & comparison | Done |
| M1 | `saturn-core`: framing, control messages, Ed25519 auth, replay and grant protection | Done |
| M2 | QUIC/TLS 1.3 transport, channel-bound auth, pinned certificate, keepalive | Done |
| M3 | Authenticated SOCKS5 and HTTP CONNECT (TCP + UDP ASSOCIATE), SSRF ACL, upstream SOCKS5 | Done |
| M4 | `saturn-server` and `saturn-client` v1.0 CLIs with TOML/JSON config, JSON events, supervised shutdown | Done |
| M5 | `smoltcp` TUN stack (Wintun and `tun_fd`), DNS handling, `saturn-ffi` C-ABI and JNI | Done |
| M6 | Loopback admin API (`/health`, `/stats`, `/clients`, `/reload`) and `saturn://v1` links | Done |
| M7 | Stealth H3/H2 ALPN, TCP/TLS H2 fallback, active-probe decoy responder, handshake padding | Done |
