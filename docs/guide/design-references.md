---
description: Primary-source onboarding patterns behind Saturn's one-command installer, stable share links, credential rotation vs revocation, and documented roadmap gaps.
---

# One-click onboarding: verified practices

This page records the primary-source patterns behind Saturn's onboarding flow — one install command, one share link, one **Connect** button. Sources were checked on 27 December 2026 and link to vendor documentation, installers, and official panel configuration files.

The goal is not to copy another product. Each pattern below ends with what Saturn does today and a link to the relevant guide; the final section lists gaps that are not shipped yet.

## 1. One command, then one explicit next step

**Evidence**

- Tailscale installs with `curl -fsSL https://tailscale.com/install.sh | sh` and ends with `Installation complete! Log in to start using Tailscale by running: ... tailscale up` ([docs](https://tailscale.com/docs/install/linux), [raw script](https://tailscale.com/install.sh)).
- Hiddify Manager runs `bash <(curl https://i.hiddify.com/release)`, installs the panel, services, and certificate, and prints the admin link; losing it is handled by `hiddify admin` ([guide](https://hiddify.com/manager/installation-and-setup/guide/), [README](https://github.com/hiddify/Hiddify-Manager)).

**In Saturn**

- `bootstrap.sh --domain` creates the panel, first node, `owner` client, and one output block with the panel URL, credentials, invite link, and firewall reminder. The expected output and next click are in [Getting Started](/guide/getting-started) and [Panel Installation](/panel/installation#what-you-should-see).

## 2. Readiness and firewall checks belong to the installer

**Evidence**

- Outline's `install_server.sh` waits for the service with `wait_shadowbox()` (`until fetch ... /access-keys`) — “Waits for the service to be up and healthy” — then `check_firewall()` probes the public API and prints the ports to open before printing the manager config ([raw script](https://raw.githubusercontent.com/OutlineFoundation/outline-apps/master/server_manager/install_scripts/install_server.sh), [docs](https://developer.getoutline.org/vpn/getting-started/server-setup-advanced)).
- Caddy serves HTTPS by default, but a publicly trusted certificate still requires DNS pointing at the server and TCP 80/443 open from the internet ([Automatic HTTPS](https://caddyserver.com/docs/automatic-https)).

**In Saturn**

- The installer verifies panel startup, HTTPS, and endpoint readiness before reporting success, prints `Open TCP 8443 and UDP 8443 in the cloud/host firewall.`, and leaves diagnostics in the dashboard. See [Getting Started](/guide/getting-started) and [Operations & Routing](/panel/operations).

## 3. Server installation over SSH from a desktop app

**Evidence**

- AmneziaVPN asks for the server IP, SSH user, and password or key, then runs an automatic install that “installs only the AmneziaWG protocol” and “will create a ready-to-use VPN connection”; the guide states “no terminal or manual commands required” ([install guide](https://docs.amnezia.org/documentation/instructions/install-vpn-on-server), [starter guide](https://amnezia.org/en/starter-guide)).
- Its limits are stated up front: supported Ubuntu/Debian versions, KVM, and random high UDP ports that some providers block ([VPS requirements](https://docs.amnezia.org/documentation/supported-linux-os-for-vps)).

**In Saturn**

- The documented owner path is still the terminal one-liner with printed output; an Amnezia-style desktop SSH wizard is not implemented yet (see [What is not implemented yet](#what-is-not-implemented-yet)). The current flow and recovery steps remain in [Getting Started](/guide/getting-started) and [Panel Installation](/panel/installation).

## 4. Stable subscription keys, but server-side revocation

**Evidence**

- Outline dynamic access keys (`ssconf://...`) let operators “update your server configuration without having to generate and distribute new keys to your users” ([Dynamic Access Keys](https://developer.getoutline.org/vpn/management/dynamic-access-keys)).
- The same page warns that “Deleting the hosted configuration does not revoke access” — connected clients stay connected and reconnecting clients reuse the last successfully fetched configuration — and that the URL is a credential that must be served over HTTPS with a long random path ([Dynamic Access Keys](https://developer.getoutline.org/vpn/management/dynamic-access-keys)).

**In Saturn**

- The invite URL `/s/<token>` stays the same when the endpoint address, key, or certificate changes, while access is governed on the server: disabling returns `403`, revoking or deleting returns `404`, and clients treat `401`/`403`/`404`/`410` as revoked while keeping the cached profile only for temporary failures. Token handling and rotation/revocation rules are in [Operations & Routing](/panel/operations#share-links-and-revocation), [API & Security Reference](/panel/api-reference), and [Security Model](/guide/security).

## 5. One user URL = invitation page + machine subscription

**Evidence**

- Remnawave serves one URL differently: “When opened from a browser, Remnawave recognizes it and serves the webpage. When a request comes from a client application, Remnawave delivers the subscription in the appropriate format based on the client type” ([Templates](https://docs.rw/learn-en/templates)).
- Hiddify also gives users one link and selects the format from the requesting app, with explicit suffixes such as `sub64/`, `singbox/`, `clashmeta/`, `wireguard/`, and `openvpn/`, and recommends the user page link over a single config link ([formats](https://hiddify.com/manager/domain-worker-cdn-and-tunneling/Subscription-link-formats-on-HiddifyManager), [configuration](https://hiddify.com/manager/configuration-and-advanced-settings/How-to-configure-Hiddify-panel-properly)).

**In Saturn**

- `https://<host>/s/<token>` is the only user-facing link: a browser gets the invitation page with **Open in Saturn**, copy, and a local QR code on the Python panel, while a Saturn client sending `Accept: application/json` gets the versioned subscription. The request/response contract is in [API & Security Reference](/panel/api-reference), and the user flow is in [Getting Started](/guide/getting-started) and [Clients](/clients/).

## 6. Deep links are useful, but the scheme is app-specific

**Evidence**

- Hiddify's `hiddify://import/<link>#<name>` opens the app and asks the user to add the profile after naming the real host ([URL scheme](https://hiddify.com/app/URL-Scheme/), [profiles.md](https://github.com/hiddify/hiddify-app/blob/main/docs/profiles.md)).
- Remnawave's official subscription-page config uses different schemes and quirks per app: `happ://add/`, `v2rayng://install-config?name=...&url=...`, `streisand://import/`, `hiddify://import/`, and Shadowrocket's `sub://` with `isNeedBase64Encoding: true` ([app-config.json](https://github.com/remnawave/subscription-page/blob/main/frontend/public/assets/app-config.json)).
- Happ accepts clipboard, QR, and deep links for subscriptions ([docs](https://docs.happ.info/main/faq/adding-configuration-subscription)); v2rayN's wiki describes subscription groups and internal `v2rayn://` share links, without a documented universal subscription deep link ([wiki](https://github.com/2dust/v2rayN/wiki/Description-of-subscription)).

**In Saturn**

- The own clients consume the share link, a subscription-only `saturn://v1?sub=<encoded share URL>#<name>` link, and direct `saturn://v1?...` snapshots; the steps are in [Clients](/clients/) and [Getting Started](/guide/getting-started). Because custom schemes fail in some in-app browsers or desktop contexts, the invitation page always keeps copy as a fallback, and cross-app deep links are not claimed.

## 7. Rotate credentials and revoke access are separate operations

**Evidence**

- Remnawave exposes both `revokeOnlyPasswords: true` — “only passwords will be revoked, without changing the short UUID (Subscription URL)” — and a full revoke that issues a new `shortUuid` ([revoke command](https://github.com/remnawave/backend/blob/main/libs/contract/commands/users/actions/revoke-user-subscription.command.ts)).
- Amnezia scopes guest access to one protocol and one device and makes it revocable, while warning that full access can change the server's root password and cannot be revoked ([guest access](https://docs.amnezia.org/documentation/instructions/share-connection), [full access](https://docs.amnezia.org/documentation/instructions/share-full-access)).

**In Saturn**

- **Rotate password** keeps the invite URL and changes transport credentials; **Revoke invite link** (Python) or **Revoke share link** (Go) invalidates the token, and **Delete** also returns `404`; the Go panel keeps the token on password rotation and only changes `device_key` in the subscription. The exact lifecycle is in [Operations & Routing](/panel/operations#share-links-and-revocation) and [Getting Started](/guide/getting-started).

## 8. Plan for a failed refresh: fallback, timeout, and local cache

**Evidence**

- Happ supports `fallback-url`: “If the main URL is unavailable, returned an error 300–599, or did not respond within 9 seconds, the application will switch to the Fallback URL” ([App management](https://docs.happ.info/main/dev-docs/app-management)).
- A subscription request that gets no response within 9 seconds produces “Timeout while adding a subscription” ([Errors](https://docs.happ.info/main/faq/errors)).

**In Saturn**

- Clients keep using the last successfully cached profile during a temporary network failure and mark a subscription revoked only on `401`/`403`/`404`/`410`; the Go panel's `409` for a stopped Endpoint is treated as temporary. Client behavior is described in [Shared Core](/clients/shared-core) and [Clients](/clients/), and status handling in [API & Security Reference](/panel/api-reference#content-negotiation).

## 9. QR and clipboard are mandatory fallbacks; links are passwords

**Evidence**

- Hiddify's user page opens the app with a big button, then falls back to **Copy Link**; the app accepts clipboard, QR, files, “QR on screen”, and “Other device”, where the receiver uses a 6-digit secret path, locks after 10 wrong tries, and only offers the link instead of importing it automatically ([Hiddify app](https://hiddify.com/app/How-to-use-Hiddify-app/), [profiles.md](https://github.com/hiddify/hiddify-app/blob/main/docs/profiles.md)).
- WireGuard uses a plain `.conf` file that clients import directly or via QR, with no subscription layer in the protocol ([Quick Start](https://www.wireguard.com/quickstart/), [client import example](https://mullvad.net/en/help/wireguard-app-windows)).

**In Saturn**

- The Python panel's **Export** page shows the invite link and a locally generated QR code, and the invitation page repeats **Open in Saturn**, copy, and QR; the Go panel's invitation page offers **Open in Saturn** and copy, so QR is never the only path. Clients also accept a pasted `https://.../s/<token>` link, making clipboard the universal fallback; see [Clients](/clients/) and [Panel Overview](/panel/).

## What is not implemented yet

These are next steps, not shipped features. Until they exist, rely on the documented flows above.

- **Desktop-app server installer over SSH (Amnezia-style).** Saturn installs from a terminal command, not from a desktop wizard that asks for SSH credentials and provisions the server. The current path is in [Panel Installation](/panel/installation).
- **Verified App Links / Universal Links (`assetlinks.json` / AASA).** Saturn clients currently rely on the custom `saturn://v1` scheme and the share-link page; verified HTTPS links that open the app directly are not implemented. Keep copy as the fallback in [Getting Started](/guide/getting-started).
- **QR code on the Go panel's invitation page.** The Python panel renders QR locally on **Export** and on the invitation page; the Go panel's self-contained invitation page has **Open in Saturn** and copy but no QR. See [Go Server Panel](/panel/go-server-panel#stable-share-links-and-public-https-url).
- **Device-count limits.** Per-user device/HWID limits (or install-count limits) are not implemented; a share link identifies a client, not a fixed number of devices. Revoking and rotating links remain the access controls in [Operations & Routing](/panel/operations#share-links-and-revocation).

Source review: 27 December 2026. Upstream documents can change; prefer the linked primary sources over secondary summaries.
