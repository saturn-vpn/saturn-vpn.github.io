---
description: Deploy a private Saturn VPN server in one command, open a stable HTTPS share link on any device, and manage or revoke client access from the panel.
---

# Getting Started

Three steps: **install the panel as the owner**, **open one share link as a user**, and **manage access from the panel**. With a domain and DNS already pointed at the server, the first connection takes about five minutes.

## Before you start

- **Server:** Debian or Ubuntu with `systemd` and Python 3.9+. **x86-64 is recommended** (CI builds `linux-x86_64`). **ARM64 (aarch64) is supported** by installing the `saturn-linux-aarch64-<tag>.tar.gz` archive; the release CI builds both `linux-x86_64` and `linux-aarch64`. For older releases, check the release assets for `saturn-linux-aarch64-*.tar.gz` before choosing an ARM server.
- **Domain (recommended):** an A/AAAA record such as `panel.example.com` pointing to the server. A domain enables managed HTTPS with Caddy and stable share links.
- **Firewall / cloud security group:** allow **TCP 80 and 443** (Caddy and ACME) and **TCP + UDP 8443** (the default Saturn VPN endpoint port when Caddy owns 443).
- **Client:** Windows, macOS, Android, or iOS. Install it from the release page linked in Step 2.

## Step 1 — Owner: install with one command

Run on the server over SSH:

```bash
curl -fsSL -o /tmp/saturn-bootstrap.sh https://github.com/saturn-vpn/saturn-panel/releases/latest/download/bootstrap.sh
sudo bash /tmp/saturn-bootstrap.sh --domain panel.example.com
```

With `--domain`, the installer:

1. installs the panel and starts it behind Caddy with a managed HTTPS certificate;
2. creates the first Saturn node and the first client named `owner`;
3. prints the panel URL, administrator login, and a ready invite link `https://panel.example.com/s/<token>`;
4. saves the sign-in details to `/root/saturn-signin.txt` (`0600`).

Print the panel address again at any time:

```bash
sudo saturn info
```

### What you should see

Look for the following keys and lines in the installer output (spacing and `<version>` depend on the release):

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

The **Invite link** is what you send to your first device. The **Open in Saturn** line is its subscription-only deep link.

In a browser, the panel URL asks you to sign in. The **Clients** page lists `owner` with status and actions, including **Export** and **Revoke invite link**; the invite link and its QR code appear after you press **Export**. The **Dashboard** shows the panel, Caddy, and Saturn endpoint readiness.

### Without a domain (HTTP mode)

```bash
curl -fsSL -o /tmp/saturn-bootstrap.sh https://github.com/saturn-vpn/saturn-panel/releases/latest/download/bootstrap.sh
sudo bash /tmp/saturn-bootstrap.sh
```

The panel is served over plain HTTP at `http://SERVER-IP:8080/saturn/`, the first node listens on **TCP/UDP 443**, and the installer creates `owner` plus a direct `saturn://v1?...` link. Open **TCP 8080** for the panel and **TCP + UDP 443** for the VPN node. **Stable one-click invite links `https://<host>/s/<token>` require HTTPS and a domain:** with an `http://` panel the panel shows "HTTPS required for one-click links" and offers only the direct link. Reinstall with `--domain HOST` for a stable, revocable invite link.

### If it didn't work

- **Installer stops before doing anything:** check the OS/architecture and that `systemd` and Python 3.9+ are present. The installer refuses unsupported systems and occupied ports.
- **Panel URL does not open:** open **TCP 80/443** in both the host firewall (`ufw`, `firewalld`, `nftables`) and the cloud provider's security group. Confirm the DNS A/AAAA record points to this server.
- **HTTPS certificate is not issued (ACME failure):** Caddy needs working DNS and inbound TCP 80/443 from the public internet. Fix DNS propagation or the firewall, then run the install command again; if it still fails, inspect `journalctl -u caddy` on the server.
- **Panel opens but the VPN does not connect:** open **TCP and UDP 8443** in every firewall layer. The panel uses 443, so the Saturn endpoint defaults to 8443 with `--domain`.
- **You only have a direct `saturn://` link (HTTP mode):** you installed without a domain. Add a domain and re-run with `--domain`, then use the new `/s/<token>` link.
- **Lost the sign-in details:** run `sudo saturn info`; recovery commands are in [Panel Installation](/panel/installation#password-and-access-recovery).

## Step 2 — User: open the share link and connect

1. Install Saturn on your device from the release page for your platform:
   - [Windows Client releases](https://github.com/saturn-vpn/saturn-client-windows/releases) · [guide](/clients/windows)
   - [macOS Client releases](https://github.com/saturn-vpn/saturn-client-macos/releases) · [guide](/clients/macos)
   - [Android Client releases](https://github.com/saturn-vpn/saturn-client-android/releases) · [guide](/clients/android)
   - [iOS Client releases](https://github.com/saturn-vpn/saturn-client-ios/releases) · [guide](/clients/ios)
2. On the same device, open the share link `https://<host>/s/<token>` that the owner sent you.
3. On the invite page tap **Open in Saturn** (or copy the link and paste it into the app's add-server field).
4. The app creates the profile, downloads the subscription immediately, and shows **Connect**. Tap it once; approve the system VPN permission if prompted.

You can also open a direct `saturn://v1?...` link, a `saturn://v1?sub=...` link, or paste the HTTPS share link into the app. Opening the same share link again refreshes the existing profile in place rather than adding a duplicate.

### What you should see

- In the browser: an invitation page for your Saturn server with a prominent **Open in Saturn** button and a copy action.
- In the app: the profile appears with the client name, the subscription refreshes automatically, and the main screen offers **Connect**.
- After tapping **Connect**: the system asks for VPN permission once (Allow / OK, and passcode on iOS/macOS). With `--domain` the endpoint uses TCP + UDP 8443; the app tries QUIC/H3 first and falls back to TCP/TLS H2 if UDP is blocked.

### If it didn't work

- **The button does not open the app:** install Saturn first, then open the link again; or use **Copy link** and paste it into the app's add-server screen.
- **The app says the subscription was rejected (401/403/404/410):** the link is disabled, revoked, deleted, or no longer valid. Ask the owner for a new link.
- **The subscription does not refresh:** check that the device can reach `https://<host>` and that the link is complete. If the network is temporarily unavailable, the app keeps using the last cached profile and blocks connection once the server reports the subscription as revoked.
- **The profile loads but Connect fails:** this is usually the VPN port, not the link. Ask the owner to confirm **TCP + UDP 8443** (or the configured endpoint port) is open and that the Saturn endpoint is running.
- **You see a direct server address instead of a share link in the app:** that profile came from a direct `saturn://v1` link (typical for IP-only installs). It works, but it will not update automatically when the server changes; use a domain-backed `/s/<token>` link for stable updates.

## Step 3 — Owner: manage clients and links

Sign in to the panel and open **Clients**:

- **Add a client:** press **Add client** and enter a username (leave the password blank to generate one). The table shows the new client with status and actions, not the link itself; press **Export** in that client's row to display the invite link and QR code. Give each person or device its own client entry; do not share one link between people.
- **Rotate password:** changes the transport password while keeping the **same** invite link. The client updates on its next refresh; no new link needs to be sent. Use this for routine rotation or after a suspected credential leak when the link itself was not exposed.
- **Disable client:** the link returns `403`, and Saturn clients mark the subscription as revoked and block connection. Re-enable the client to restore access.
- **Revoke invite link / delete client:** **Revoke invite link** invalidates the current token permanently; the next **Export** creates a new link. Deleted clients return `404` as well. Saturn clients treat `401`, `403`, `404`, and `410` as revoked and block connection.
- **Change the endpoint address, key, or certificate:** the share URL stays the same; the next subscription refresh updates the profile with the new address or pin.

### What you should see

- The **Clients** table shows each client's username, status (Enabled/Disabled), usage if metrics are available, and **Actions**: **Export**, plus a menu with **Edit client**, **Export options**, **Export TOML**, **Revoke invite link**, **Disable/Enable**, **Rotate password**, and **Delete**. The invite link and QR are shown after you press **Export**.
- After **Rotate password**, a client with an existing profile keeps the same link and reconnects with new credentials after refresh.
- After **Disable**, opening or refreshing the link returns `403`; after **Revoke invite link** or **Delete**, the old link returns `404`.

### If it didn't work

- **Shared link opens on a phone but not on a desktop browser:** the web page and the app receive different responses from the same URL by design (`Accept: text/html` vs `Accept: application/json`). Always test the link by pasting it into the Saturn client.
- **Old link still opens the invite page after revoke:** check the actual status by refreshing in the client; browsers may show a cached page. The app treats `401/403/404/410` as revoked and blocks connection.
- **You need to change the domain:** the two panels determine the share-link origin differently. The **Python panel** derives the public origin from the HTTPS request (behind Caddy), so after moving to a new domain open the panel on the new domain and press **Export** again. The **Go panel** takes the origin from **Settings → Share links → Public HTTPS URL**; changing that URL changes the origin for new and re-issued links, while the token stays the same. In both cases old links remain bound to the old host (they may keep working there while that host reaches the panel and the token is not revoked); revoke links for a retired or compromised origin. See [Operations & Routing](/panel/operations#share-links-and-revocation).
- **Rotating the password broke a client:** make sure the client supports subscription refresh and open the share link again; direct `saturn://v1` links (not backed by `/s/<token>`) do not auto-update and must be reissued.

## Next steps

- [Panel Installation](/panel/installation) — flags, access modes, updates, recovery.
- [Operations & Routing](/panel/operations) — shared-link lifecycle, Xray routing, backups.
- [SATURN Protocol](/protocol/) and [CLI & Deployment Guide](/protocol/cli-guide) — run `saturn-server` and `saturn-client` without the panel.
- [Security Model](/guide/security) — tokens, TLS, revocation, and secret storage.
- [Design References](/guide/design-references) — primary-source onboarding patterns behind this flow, and what is not implemented yet.
