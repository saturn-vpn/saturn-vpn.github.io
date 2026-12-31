---
description: Content negotiation and subscription JSON v1 contract for /s/<token>, HTTP security headers, panel API authentication, and rate limits.
---

# API & Security Reference

## Public share endpoint (`/s/<token>`)

Both panels expose one stable share URL per client:

```text
https://<host>/s/<token>
```

`<token>` is a long random, unguessable identifier. Treat the complete URL as a bearer credential: anyone who knows it can fetch the client's subscription until the link is revoked or the client is deleted.

### Content negotiation

| Request | Response |
| --- | --- |
| Browser / `Accept: text/html` | `200 text/html` invitation page with **Open in Saturn** and a copy button. The deep link is `saturn://v1?sub=<URL-encoded share URL>#<name>`. |
| Saturn client / `Accept: application/json` | `200 application/json` subscription document (`version: 1`). |
| Client disabled, expired, or over quota; Inbound disabled | `403` |
| Stopped Endpoint or unset/cleared Public HTTPS URL (Go panel) | `409` — temporary error; not treated as revoked, clients keep the cached profile |
| Link revoked or client deleted | `404` (clients also treat `401` and `410` as revoked) |
| Unknown `/s/...` route | `404` with a short error body |

The HTML invitation page on the Python panel also shows a locally generated QR code. The Go panel's self-contained invitation page has **Open in Saturn** and a copy action but no QR code.

Recommended response headers:

```http
Cache-Control: no-store
Referrer-Policy: no-referrer
X-Content-Type-Options: nosniff
X-Robots-Tag: noindex
```

Never log the raw token or full share path. Do not place tokens in query strings; keep them in the path segment. Do not load third-party scripts, fonts, or images on the invitation page.

### Subscription document (`version: 1`)

The Saturn client accepts the following JSON shape. Unknown optional fields may be added in future revisions; `version` must stay `1` until a new client capability is negotiated.

```json
{
  "version": 1,
  "name": "alice",
  "addresses": ["vpn.example.com:8443"],
  "sni": "vpn.example.com",
  "pin_sha256": "<64-hex sha256 of the server TLS certificate>",
  "device_key": "<64-hex Ed25519 device private key>",
  "transport": "auto",
  "stealth": true,
  "padding": true,
  "has_ipv6": true,
  "dns": ["1.1.1.1", "1.0.0.1"],
  "certificate": "<optional PEM certificate>"
}
```

- `address` is accepted as a single-address alias for `addresses`.
- `version` is required; a document with a missing version or a version greater than `1` is rejected.
- `transport` is `auto`, `quic`, or `tcp`.
- `pin_sha256` is required if the server uses a self-signed certificate; otherwise `certificate` or WebPKI validation is used.
- `device_key` is a private credential delivered only over HTTPS. The app stores it in the platform secret vault and never sends it anywhere except during SATURN authentication.
- Clients update the existing profile in place when the same share URL is imported again; they must not create duplicates.
- On `401`/`403`/`404`/`410`, clients mark the profile's subscription revoked and block `Connect`. On a temporary network error, they keep using the cached profile without treating the link as revoked.

### Link and rotation semantics

| Operation | Share URL | Subscription content | Client outcome |
| --- | --- | --- | --- |
| Rotate password/keys | Same | New credentials/pin | Refresh succeeds; profile updated |
| Disable client | Same | `403` | Revoked; connection blocked |
| Re-enable client | Same | `200` again | Refresh succeeds; connection allowed |
| Revoke link | Token invalidated; issue a new link | Old link no longer served | Old URL returns `404`; the new link must be imported |
| Delete client | Removed | `404` | Old link stays invalid |
| Change endpoint address/certificate | Same | New address/pin/certificate | Refresh updates the same profile |
| Change **Public HTTPS URL** (Go panel) | Token stays the same | Origin for new/re-issued links changes | Old host keeps working while requests reach the panel and the token is not revoked; revoke links for a retired or compromised origin |

Origins differ by panel: the **Python panel** derives the public origin from the HTTPS request (behind Caddy), while the **Go panel** uses **Settings → Share links → Public HTTPS URL**. Old links remain tied to the old host in both cases; for the Python panel, open the new domain and press **Export** again.

## Deep link (`saturn://v1`)

Canonical URI form:

```text
saturn://v1?addr=vpn.example.com%3A8443&sni=vpn.example.com&pin=<hex>&transport=auto&stealth=1&pad=1#alice
```

| Parameter | Notes |
| --- | --- |
| `addr` (`address`, `server`) | Comma-separated `host:port` list |
| `sni` | TLS SNI / hostname |
| `pin` | 64-hex SHA-256 pin of the server TLS certificate |
| `key` | Device private key (sensitive; avoid embedding in shareable links when possible) |
| `enroll` | One-use enrollment grant |
| `transport` | `auto` (default), `quic`, or `tcp` |
| `stealth`, `pad` / `padding` | `1`/`0` booleans |
| `dns` | Comma-separated resolvers |
| `sub` | HTTPS subscription URL; a link with `sub` may omit `addr` |
| `#name` or `name=` | Display name |

The share-link flow uses a subscription-only deep link: `saturn://v1?sub=<encoded https://host/s/token>#<name>`. The client fetches the HTTPS URL with `Accept: application/json`, then applies the returned settings. The subscription URL must use `https://`.

## Primary panel (`saturn-panel`, Python)

Administrative routes live beneath the configured panel path (default `/saturn/`).

- **Authentication:** session cookie with `HttpOnly`, `SameSite=Strict`, and `Secure` over HTTPS.
- **CSRF:** state-changing requests (`POST`, `PUT`, `DELETE`) require a session-bound CSRF token.
- **Headers:** `Content-Security-Policy` with `img-src 'self' data:` (data-URI QR codes and inline SVG without external hosts), `Strict-Transport-Security` under HTTPS, `X-Content-Type-Options: nosniff`.
- **Audit:** administrative events are written without secrets to `/var/lib/saturn/activity.jsonl` and the `saturn.service` journal.
- **Share links:** generated and revoked by the panel's client routes; the public `/s/<token>` handler never requires an admin session and never returns admin data.

Exact admin route paths are internal to the panel build; use the panel UI or inspect the application routes in the `saturn-panel` repository if you are extending it.

## Go panel (`saturn-server-panel`)

- **Admin UI:** loopback-only by default; use an SSH tunnel or a carefully scoped HTTPS proxy.
- **API tokens:** created under **Settings → API tokens**, named, revocable, read-only by default, with an explicit client-management permission for mutations and link export. Send `Authorization: Bearer <token>`.
- **API surface:** inbounds, clients, connection-link export, share-link issue/revocation, usage, and host metrics. The complete routes, payloads, and status codes are documented in [`saturn-server-panel/API.md`](https://github.com/saturn-vpn/saturn-panel/blob/main/saturn-server-panel/API.md); treat that file as authoritative when it differs from this overview.
- **Public share route:** `/s/<token>` works without an API token and returns the same HTML/JSON contract described above. Configure **Settings → Share links → Public HTTPS URL** and click **Save public URL** before issuing share links; without it, share-link API issuance returns `409` and the UI shows `Set public HTTPS URL in Settings`. Only an `https://` origin (no path, query, fragment, credentials, loopback or `localhost`) is accepted.
- **Lifecycle:** repeat share-link requests return the same link. Rotating the client password changes `device_key` in the JSON document but keeps the token. Disabling/expiry/over-quota returns `403`; a stopped Endpoint returns `409`; unknown, revoked, or deleted tokens return `404`. Changing Public HTTPS URL changes the origin for new and re-issued links, while the token stays the same and the old host keeps working while requests reach the panel and the token is not revoked. For a retired or compromised origin, revoke the links.
- **Status codes:** invalid/revoked API token `401`, missing permission `403`, missing resource `404`; error bodies `{"error":"..."}`.

### Rate limits and session hardening

- Per-IP login throttling uses a bounded map so distributed floods cannot grow memory without bound.
- Password verification runs outside the panel mutex, so slow hashes do not stall dashboards or active sessions.
- TOTP codes are single-use for their validity window, and toggling TOTP invalidates existing admin sessions.
- Exported links and tokens are credentials: do not include them in issue reports, logs, or screenshots.
