---
description: Wire specification for SATURN v1.0.0 covering QUIC v1 and TCP/TLS 1.3 MuxFrame transport, saturn-auth-v2 channel binding, and control stream framing.
---

# Wire Specification (v1.0.0)

This page summarizes the **SATURN v1.0.0** wire protocol. The full repository specification is [`saturn/docs/SPEC.md`](https://github.com/saturn-vpn/saturn/blob/main/docs/SPEC.md).

SATURN carries control messages, proxied flows, and framed datagrams over **QUIC v1** (RFC 9000) with **TLS 1.3** (RFC 8446), with a **TCP/TLS 1.3** fallback on the same endpoint.

## Transport parameters

- **Primary transport:** QUIC v1 over UDP (`quinn` + `rustls` with `ring`); ALPN offers `h3` and `saturn/1`.
- **Fallback transport:** TCP/TLS 1.3 with an 8-byte `TCP_AUTH_PREFACE` (`SAT1\x00\x01\r\n`, `[0x53, 0x41, 0x54, 0x31, 0x00, 0x01, 0x0D, 0x0A]`) followed by control framing and post-`AuthOk` binary `MuxFrame` (`0x01`..`0x09`) multiplexing; ALPN offers `h2` and `http/1.1` in stealth mode. It uses the same authentication and framed protocol; clients select `transport = auto|quic|tcp`.
- **Stealth defaults:** browser-like ALPN, active-probe HTTP/1.1/H2/H3 decoy responses, and client random handshake padding are enabled by default.
- **Keepalive / idle timeout:** 10 s keepalive, 60 s idle timeout, automatic client reconnect.
- **Server identity:** Ed25519 key pair wrapped in a deterministic self-signed X.509 certificate (`server-cert.der`), pinned by the client, or an operator-provided PEM certificate/key pair.
- **Device identity:** per-device Ed25519 key pair enrolled in `devices.toml` (`public_key = "<64-hex>"`) or through a server-signed one-use `EnrollmentGrant`.

## Channel-bound authentication (`saturn-auth-v2`)

Both peers derive a 32-byte binding value from the TLS 1.3 session using RFC 8446 §7.5:

```text
channel_binding = export_keying_material(
    length  = 32,
    label   = b"EXPORTER-saturn-auth-v1",
    context = b""
)
```

The client signs this transcript with its Ed25519 private key:

```text
b"saturn-auth-v2"
  || version:u8
  || device_pubkey[32]
  || session_nonce[16]      // CSPRNG per handshake
  || timestamp_ms:u64(BE)
  || channel_binding[32]
```

### Verification and rejection

1. The server rejects timestamps outside `max_skew_ms` (default 120 s).
2. The server verifies the Ed25519 signature (and `EnrollmentGrant` validity, version, and clock skew) before checking or inserting `(device_pubkey, session_nonce)` into its bounded per-device replay cache. Re-enrolling an existing device preserves its existing policy.
3. Consumed `EnrollmentGrant` nonces are retained until expiry.
4. On failure, the server sends `AuthReject` on Stream 0 and closes the QUIC connection with application error code **`0x1001`** (or serves a stealth decoy responder in stealth mode). No datagrams or proxy streams are processed before `AuthOk`.
5. Device policy (enabled flag, concurrent sessions, byte quota, expiry) is evaluated during authentication; accounting snapshots are exposed through the loopback admin API.

## Control stream framing (Stream 0)

Every control message uses a length-prefixed frame, maximum payload 65,536 bytes:

```text
kind:u8 | length:u32(BE) | payload[length]
```

| Kind | Name | Payload layout |
| --- | --- | --- |
| `0x01` | `Ping` | `nonce:u64(BE)` |
| `0x02` | `Pong` | `nonce:u64(BE)` |
| `0x03` | `Pad` | `padding[length]` (`length <= 1024`) |
| `0x10` | `AuthRequest` | `version:u8 \| device_pubkey[32] \| session_nonce[16] \| timestamp_ms:u64(BE) \| signature[64]` |
| `0x11` | `AuthOk` | `session_id:u64(BE) \| config_hash[32] \| max_packet_size:u16(BE) \| idle_timeout_secs:u16(BE)` |
| `0x12` | `AuthReject` | `reason:u8 \| detail_len:u16(BE) \| detail_utf8[detail_len]` |
| `0x13` | `EnrollRequest` | `grant_len:u16(BE) \| grant[grant_len] \| AuthRequest` |
| `0x20` | `StatsReport` | `bytes_up:u64(BE) \| bytes_down:u64(BE) \| active_streams:u32(BE)` |

`RejectReason` values: `1` `UnknownDevice`, `2` `BadSignature`, `3` `Expired`, `4` `QuotaExceeded`, `5` `UnsupportedVersion`, `6` `PolicyDenied`.

### TCP/TLS fallback multiplexing (`MuxFrame`)

After `AuthOk` on the TCP/TLS fallback transport, streams and datagrams are multiplexed using binary `MuxFrame` packets (`kind:u8 | length:u32(BE) | body[length]`, max payload 32,768 bytes):

| Kind | Name | Body layout |
| --- | --- | --- |
| `0x01` | `Open` | `stream_id:u32(BE)` |
| `0x02` | `Data` | `stream_id:u32(BE) \| payload` |
| `0x03` | `Fin` | `stream_id:u32(BE)` |
| `0x04` | `Reset` | `stream_id:u32(BE) \| code:u16(BE)` |
| `0x05` | `WindowUpdate` | `stream_id:u32(BE) \| increment:u32(BE)` |
| `0x06` | `Ping` | `nonce:u64(BE)` |
| `0x07` | `Pong` | `nonce:u64(BE)` |
| `0x08` | `Pad` | `zeroes[len]` |
| `0x09` | `UdpDatagram` | `payload` |

## Proxy transport

After `AuthOk`, each proxied flow is carried by its own bidirectional QUIC stream (or a multiplexed `MuxFrame` stream in TCP/TLS fallback mode). TCP flows use RFC 1928 address types:

1. **Client → server target header:**

   ```text
   atyp:u8 | address | port:u16(BE)
   ```

   - `0x01`: IPv4 (4 bytes)
   - `0x03`: domain (`len:u8` + `1..=255` UTF-8 bytes)
   - `0x04`: IPv6 (16 bytes)

2. **Server → client connect status:**
   - `0x00`: succeeded
   - `0x01`: general failure
   - `0x02`: denied by the egress SSRF ACL
   - `0x03`: network unreachable
   - `0x04`: host unreachable
   - `0x05`: connection refused

3. **Full-duplex forwarding:** TCP half-close propagates independently in both directions.

Additional v1.0 surfaces: SOCKS5 `UDP ASSOCIATE` with DNS relay, HTTP CONNECT, optional upstream SOCKS5 forwarding, and a user-space `smoltcp` TUN stack (Wintun on Windows, `tun_fd` on Unix) with DNS handling.

### Egress SSRF policy

Before dialing, the server resolves the target and rejects loopback, RFC 1918 private, CGNAT (`100.64.0.0/10`), link-local (`169.254.0.0/16`, `fe80::/10`), ULA (`fc00::/7`), `0.0.0.0/8` / unspecified, broadcast, multicast, and IPv4-mapped restricted IPv6 addresses (including when forwarding through `socks5_upstream`) unless `--allow-private` is passed. This flag is intended for local testing only.

## Datagram framing

Core datagram framing uses an 8-byte header plus payload (maximum payload 1,350 bytes):

```text
version:u8 | flags:u8 | reserved:u16 | length:u16(BE) | af:u8 | hop:u8 | payload[length]
```

- `af`: `0` keepalive (empty payload), `4` IPv4 (non-empty), `6` IPv6 (non-empty).
- `flags`: `0x01` `DONT_FRAGMENT`, `0x02` `ECN_CAPABLE`; unknown bits are ignored for forward compatibility.

## Control plane and `saturn://v1`

- **Admin API:** `GET /health` (unauthenticated), `GET /stats`, `GET /clients`, `POST /reload`; optional Bearer token via `[metrics] auth_token`. Bind to loopback. On Unix, `SIGHUP` reloads devices.
- **`saturn://v1` URI:** canonical `saturn://v1?...` profile/invitation link. Query keys: `addr` (also `address`, `server`), `sni`, `pin`, `key`, `enroll`, `transport`, `stealth`, `pad`/`padding`, `dns`, `sub`; the name follows `#` (or `name=`). A link with `sub` may omit `addr`.
- **Stable share links:** panels expose `https://<host>/s/<token>`. Browsers receive an HTML invitation page; Saturn clients sending `Accept: application/json` receive a JSON subscription (`version: 1`) with endpoint, pin/certificate, device key, transport, IPv6, and DNS fields. The URL remains valid across address, password, and certificate changes until revoked.

## Security properties and limitations

- Authentication binds each session to the TLS exporter value; device private keys stay on the client.
- The server fails closed on the egress ACL and does not process traffic before `AuthOk`.
- `--allow-private` and `--no-stealth` weaken default protections and are for testing only.
- The implementation has not been externally audited; review the code and threat model before relying on it in high-risk deployments.
