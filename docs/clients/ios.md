# iOS Client (`saturn-client-ios`)

An open-source native iOS VPN client built with **.NET 10 for iOS (UIKit)** and `NEPacketTunnelProvider`, powered by the shared SATURN engine (`SaturnCore.xcframework`) inside the packet tunnel extension. Current source version: **2.0.0**.

## Install

1. Open the [iOS Client Releases page](https://github.com/sartun-vpn/saturn-client-ios/releases/latest).
2. Read the release notes for available artifacts: simulator builds, unsigned IPA archives, checksums, and any signed distribution channel.
3. Physical iPhones and iPads cannot install an unsigned IPA. If the release provides only an unsigned IPA, re-sign both the host app and the tunnel extension with your Apple Developer certificate and provisioning profiles granting **App Group**, **Keychain Sharing**, and **Network Extension (`packet-tunnel-provider`)** capabilities.

## Connect with a share link

1. Open the link from your server owner (`https://<host>/s/<token>`) on the iPhone or iPad and tap **Open in Saturn**, or copy the link.
2. Paste it into the app's add-server field. The app also accepts `saturn://v1?sub=...` links (subscription-only) and direct `saturn://v1?...` links.
3. Tap **Connect**, allow the VPN configuration prompt, and enter your passcode if asked.

Opening the same share link again refreshes the existing profile without duplicates. Subscription refresh applies address, password, and certificate changes automatically. A disabled or revoked link (`401`/`403`/`404`/`410`) marks the subscription revoked and blocks connection; a temporary network outage keeps the cached profile usable.

## Features

- **Keychain Sharing vault:** persistent `SecKeyChain` item with `AfterFirstUnlockThisDeviceOnly` accessibility, shared with the tunnel extension through keychain access groups, with a safe fallback for unsigned Simulator builds.
- **Reliable tunnel lifecycle:** observes `NEVpnConnection` status changes, fails fast when connecting ends disconnected/invalid, awaits clean shutdown, and configures On-Demand Connect for the kill switch.
- **TUN-only backend:** clamps MTU to a safe range and does not expose desktop proxy mode.
- **UIKit interface:** Home, Servers, Routing, Logs, and Settings tabs; swipe-to-delete; VoiceOver labels on tabs and primary controls; dark/light themes; alerts and error reporting.
- **Deep links:** share links and `saturn://v1` links are accepted through `CFBundleURLTypes`.

## Build the native engine

Building the packet tunnel extension requires `third_party/saturn/SaturnCore.xcframework`, built from `saturn/crates/saturn-ffi` (SATURN v1.0.0). The framework is generated at build time and is not committed to the repository.

Requirements: macOS with Xcode (`xcodebuild`, `xcrun`, `lipo`), Rust, a `saturn` checkout next to this repository (`../saturn`) or `SATURN_SRC=/path/to/saturn`, and the iOS Rust targets:

```bash
# sibling saturn checkout next to this repo, or set SATURN_SRC=/path/to/saturn
git clone https://github.com/sartun-vpn/saturn.git ../saturn

rustup target add aarch64-apple-ios aarch64-apple-ios-sim x86_64-apple-ios
bash scripts/build-ffi.sh
```

`build-ffi.sh` builds `saturn-ffi` in release mode for device `aarch64-apple-ios`, simulator `aarch64-apple-ios-sim`, and simulator `x86_64-apple-ios`, combines the simulator slices, and produces `third_party/saturn/SaturnCore.xcframework` with a device arm64 slice and a simulator arm64/x86_64 slice. If the optional `x86_64-apple-ios` target cannot be built, the script warns and continues with the arm64 simulator slice. Then compile the extension:

```bash
bash scripts/build-extension.sh
```

CI checks out `saturn` at `v1.0.0`, installs the Rust iOS targets, and runs `scripts/build-ffi.sh` before `scripts/build-extension.sh`. Native engine builds require macOS with Xcode and are not performed on Windows; use macOS or rely on CI.

## Build the app on macOS

Requires macOS, Xcode, `xcodegen` (`brew install xcodegen`), and the .NET 10 iOS workload (`dotnet workload install ios`), with `SaturnCore.xcframework` built as above. `scripts/build-extension.sh` compiles the tunnel extension, synchronizes bundle versions from the app, and embeds the frameworks into the app bundle.

See the [Releases page](https://github.com/sartun-vpn/saturn-client-ios/releases) for current build artifacts and [Shared Core](/clients/shared-core) for subscription behavior.
