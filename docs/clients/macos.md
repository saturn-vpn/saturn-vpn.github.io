---
description: Install and use Saturn for macOS (Avalonia 11, .NET 10) on Apple Silicon and Intel Macs with Keychain vault, proxy/TUN modes, and share links.
---

# macOS Client (`saturn-client-macos`)

A minimal open-source Saturn VPN client for **Apple Silicon** and **Intel** Macs built with **Avalonia 11** and **.NET 10**. Current source version: **2.0.1**.

## Install

1. Open the [macOS Client Releases page](https://github.com/saturn-vpn/saturn-client-macos/releases/latest).
2. Download the `.dmg` matching your Mac (Apple Silicon or Intel) and verify its SHA-256 against the release's `SHA256SUMS.txt`.
3. Open the disk image, drag **Saturn.app** to **Applications**, and launch it. Portable `.zip` archives of the same app bundles are also published.

Release builds may be ad-hoc signed rather than Developer ID notarized. On first launch, either right-click the app → **Open**, or clear the quarantine attribute after verifying the checksum:

```bash
xattr -dr com.apple.quarantine Saturn.app
```

## Connect with a share link

1. Open the link from your server owner (`https://<host>/s/<token>`), or copy it.
2. Add it in Saturn by pasting the link; the app also accepts `saturn://v1?sub=...` and direct `saturn://v1?...` links, TOML files, clipboard content, and subscription JSON.
3. Tap the central orb to **Connect** and approve the VPN permission on first use.

Opening the same share link again updates the existing profile without duplicates. Subscription refresh applies address, password, and certificate changes under the same URL. If the owner disabled or revoked the link (`401`/`403`/`404`/`410`), the app marks the subscription revoked and blocks connection; during a temporary network outage it keeps using the cached profile.

## Features and platform adapters

- **Keychain vault:** AES-256-GCM envelope keys stored in macOS Keychain via `security -i` stdin (secrets are never passed via `-w` argv), fail-closed while preserving user-session Keychain access across elevated TUN relaunch.
- **System proxy:** captures and restores HTTP, HTTPS, SOCKS, and `proxybypassdomains` across active network services via `networksetup`.
- **TUN elevation:** POSIX-quoted `osascript` privilege elevation (120 s interactive timeout) preserving `SATURN_HOME`.
- **Deep links:** handles share links and `saturn://v1` deep links through `CFBundleURLTypes` and application activation, plus CLI arguments.
- **Networking helpers:** `lsof`-based local port → process owner lookup and `netstat -ibn` traffic counters with dynamic `utun*` interface discovery.
- **Launch at login:** `~/Library/LaunchAgents/org.saturn.ui.plist` (written only when toggled by the user).
- **UI:** five tabs (Home, Servers, Routing, Logs, Settings), dark/light/system themes, server deletion, and native dialogs.

## Data storage

Data lives in `~/Library/Application Support/Saturn`. Set `SATURN_HOME` to override the data root for portable or automated runs.

## Build and CI

Every push to `main` builds both Apple Silicon and Intel app bundles and runs unit tests plus live-endpoint end-to-end checks. Release files and checksums are attached to the [Releases page](https://github.com/saturn-vpn/saturn-client-macos/releases).
