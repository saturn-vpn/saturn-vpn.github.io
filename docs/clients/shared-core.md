---
description: Architecture and tests of saturn-client-shared v2.0.1 — portable .NET 10 libraries for deep links, subscriptions, routing, engine, and UiContract.
---

# Shared Core (`saturn-client-shared`)

`saturn-client-shared` provides the portable **`net10.0`** libraries reused across Windows, macOS, Android, and iOS via the `shared/` git submodule. Current source version: **2.0.1**.

## Assemblies

| Library | Responsibility |
| --- | --- |
| `Saturn.Core` | Models, `DeepLinkCodec` (`saturn://v1?...` and subscription-only `sub=` links), TOML/JSON importers, `SubscriptionClient` (versioned JSON, revocation statuses, cache), `ClientConfigWriter` (`ep.HasIpv6`-gated IPv6 routes), rule matcher (GeoIP + IPv4/IPv6 CIDR), routing compiler, secure profile persistence |
| `Saturn.Engine` | Engine discovery, `SHA256SUMS.txt`-verified atomic engine downloads, version checks, process runner (fail-fast `EngineSignal.Error` + exit stream drain), structured log parsing |
| `Saturn.Routing` | Local mixed HTTP/HTTPS CONNECT + SOCKS5 router (IPv4/IPv6 direct dials, HTTP `431`/`400` header guard, UDP control/cancellation monitoring, credential check for `AllowLanConnections`), live rule reloads, lazy process lookup |
| `Saturn.Desktop` | Desktop VPN backend combining engine supervision with the routing layer |
| `Saturn.AppLogic` | `ConnectionController` (cancellable subscription fetch, up to 5 reconnect attempts, stale `client-*.toml` cleanup, kill-switch preservation, proxy-mode gating) and `InviteFlow` (UI-thread marshaled profile updates) |
| `Saturn.Presentation` | Shared MVVM ViewModels, commands, and `UiContract` (tabs, labels, palette) |

## Share-link and subscription flow

1. **Deep link:** the app accepts `saturn://v1?sub=<encoded share URL>#<name>` as well as direct `saturn://v1?addr=...` links. The subscription URL must start with `https://`.
2. **Fetch:** `SubscriptionClient` sends `Accept: application/json` to the share URL with a 30-second timeout. It does not auto-follow HTTP redirects and supports certificate pinning or a PEM certificate from the existing profile.
3. **Apply:** the returned `version: 1` JSON subscription updates the existing profile in place — server addresses, SNI, pin/certificate, device key, transport, stealth, padding, IPv6 hint, and DNS.
4. **Revocation:** HTTP `401`, `403`, `404`, and `410` mark the profile as revoked (`SubscriptionRevoked`, `SubscriptionHttpStatus`) with a user-facing reason; `Connect` is blocked. A transport failure or offline state keeps the cached profile and last refresh error instead.
5. **Cache:** on success the app shows the last refresh time and clears the previous error. Opening the same link again matches the existing subscription rather than creating a duplicate.

## Platform contract

Run the automated UI-contract check in any client repository:

```bash
python3 shared/scripts/check-ui-contract.py --repo .
```

The checker decodes XML/HTML entities in `.xaml` and `.axaml` files and fails if a platform head duplicates copy owned by `UiContract.Texts`.

## Tests and releases

```bash
dotnet build Saturn.Shared.slnx -c Release
dotnet test Saturn.Shared.slnx -c Release
```

Unit tests cover the deep-link codec, subscription parsing and revocation handling, routing, and architecture boundaries (no UI or OS framework references in plain `net10.0` assemblies). Release tags publish versioned packages and `SHA256SUMS.txt` on the [Releases page](https://github.com/saturn-vpn/saturn-client-shared/releases).
