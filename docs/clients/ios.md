---
description: Install and build Saturn for iOS (.NET 10 UIKit, NEPacketTunnelProvider, Keychain Sharing, SaturnCore.xcframework) with share links and On-Demand VPN.
---

# iOS Client (`saturn-client-ios`)

An open-source native iOS VPN client built with **.NET 10 for iOS (UIKit)** and `NEPacketTunnelProvider`, powered by the shared SATURN engine (`SaturnCore.xcframework`) inside the packet tunnel extension. Current source version: **2.0.1**.

## Install

1. Open the [iOS Client Releases page](https://github.com/saturn-vpn/saturn-client-ios/releases/latest).
2. Read the release notes for available artifacts: simulator builds, unsigned IPA archives, checksums, and any signed distribution channel.
3. Physical iPhones and iPads cannot install an unsigned IPA. If the release provides only an unsigned IPA, re-sign both the host app and the tunnel extension with your Apple Developer certificate and provisioning profiles granting **App Group**, **Keychain Sharing**, and **Network Extension (`packet-tunnel-provider`)** capabilities.

## Connect with a share link

1. Open the link from your server owner (`https://<host>/s/<token>`) on the iPhone or iPad and tap **Open in Saturn**, or copy the link.
2. Paste it into the app's add-server field. The app also accepts `saturn://v1?sub=...` links (subscription-only) and direct `saturn://v1?...` links.
3. Tap **Connect**, allow the VPN configuration prompt, and enter your passcode if asked.

Opening the same share link again refreshes the existing profile without duplicates. Subscription refresh applies address, password, and certificate changes automatically. A disabled or revoked link (`401`/`403`/`404`/`410`) marks the subscription revoked and blocks connection; a temporary network outage keeps the cached profile usable.

## Features

- **Keychain Sharing vault:** persistent `SecKeyChain` item with `AfterFirstUnlockThisDeviceOnly` accessibility, shared with the tunnel extension through Team ID-prefixed keychain access groups on signed builds, with a persistent Simulator vault fallback for unsigned Simulator builds.
- **Reliable tunnel lifecycle & IPv6 leak protection:** `PacketTunnelProvider` waits for `CONNECTED`/`FAILED` before completing `startTunnel`, tracks in-flight FFI calls via `DispatchGroup` before `saturn_client_destroy`, observes `defaultPath` for `saturn_client_notify_network_change`, reports live stats via `handleAppMessage`, disables On-Demand rules before user-initiated stop, and configures `NEIPv6Settings` (capturing IPv6 inside the tunnel when IPv6 is disabled, and excluding server endpoint IPs) to prevent cleartext IPv6 leaks.
- **TUN-only backend:** clamps MTU to `576..1400`, normalizes DNS servers, honors included/excluded routes, and does not expose desktop proxy mode.
- **UIKit interface:** Home, Servers, Routing, Logs, and Settings tabs; `UIAlertController` confirmation for swipe-to-delete, server switching, and rule import; VoiceOver labels on tabs and primary controls; dark/light/system themes; alerts and error reporting.
- **Deep links:** share links and `saturn://v1` links are accepted through `CFBundleURLTypes` (including cold-start `LaunchOptionsUrlKey`).

## Build the native engine

Building the packet tunnel extension requires `third_party/saturn/SaturnCore.xcframework`, built from `saturn/crates/saturn-ffi` (SATURN v1.0.1). The framework is generated at build time and is not committed to the repository.

Requirements: macOS with Xcode (`xcodebuild`, `xcrun`, `lipo`), Rust, a `saturn` checkout next to this repository (`../saturn`) or `SATURN_SRC=/path/to/saturn`, and the iOS Rust targets:

```bash
# sibling saturn checkout next to this repo, or set SATURN_SRC=/path/to/saturn
git clone https://github.com/saturn-vpn/saturn.git ../saturn

rustup target add aarch64-apple-ios aarch64-apple-ios-sim x86_64-apple-ios
bash scripts/build-ffi.sh
```

`build-ffi.sh` builds `saturn-ffi` in release mode for device `aarch64-apple-ios`, simulator `aarch64-apple-ios-sim`, and simulator `x86_64-apple-ios`, combines the simulator slices, generates `module.modulemap` alongside `saturn_ffi.h`, and produces `third_party/saturn/SaturnCore.xcframework` with headers and module map in both slices. If the optional `x86_64-apple-ios` target cannot be built, the script warns and continues with the arm64 simulator slice. Then compile the extension:

```bash
bash scripts/build-extension.sh
```

CI checks out `saturn` at `v1.0.1`, installs the Rust iOS targets, and runs `scripts/build-ffi.sh` before `scripts/build-extension.sh`. Native engine builds require macOS with Xcode and are not performed on Windows; use macOS or rely on CI.

## Build the app on macOS

Requires macOS, Xcode, `xcodegen` (`brew install xcodegen`), and the .NET 10 iOS workload (`dotnet workload install ios`), with `SaturnCore.xcframework` built as above. `scripts/build-extension.sh` compiles the tunnel extension, synchronizes `CFBundleShortVersionString` and `CFBundleVersion` from `Saturn.app/Info.plist`, and embeds `SaturnTunnel.appex` into `Saturn.app/PlugIns`.

See the [Releases page](https://github.com/saturn-vpn/saturn-client-ios/releases) for current build artifacts and [Shared Core](/clients/shared-core) for subscription behavior.
