---
description: Install and build Saturn for Android (.NET 10, VpnService, Android Keystore, JNI) with Always-On VPN support, share links, and APK/AAB builds.
---

# Android Client (`saturn-client-android`)

An open-source native Android VPN client built with **.NET 10 for Android** and Android `VpnService`, powered by the shared SATURN engine (`libsaturn_android.so` via JNI). Current source version: **2.0.1**.

## Install

1. Open the [Android Client Releases page](https://github.com/saturn-vpn/saturn-client-android/releases/latest).
2. Download the asset matching your device (ARM64 phones/tablets or x86_64 emulators) and verify its SHA-256 against the release's `SHA256SUMS.txt`.
3. If Google Play is unavailable in your region, install the signed APK from the release and allow installation from that source when Android asks.

Release notes list signing status and checksums. Current source version is 2.0.1.

## Connect with a share link

1. Open the link from your server owner (`https://<host>/s/<token>`). In the browser, tap **Open in Saturn**; the app opens and asks to add the profile.
2. Or copy the link and paste it in the app's add-server screen. The app also accepts `saturn://v1?sub=...` and direct `saturn://v1?...` links.
3. Tap **Connect** and approve Android's VPN connection request.

Opening the same link again refreshes the existing profile instead of creating a duplicate. Subscription refresh applies server address, password, and certificate changes automatically. If the link is disabled or revoked (`401`/`403`/`404`/`410`), the app marks the subscription revoked and blocks connection; during a temporary network outage it keeps using the cached profile.

## Features

- **Android Keystore encryption:** a hardware-backed (where available) AES-256-GCM key wraps a persistent 32-byte master key in private shared preferences (fail-closed) and encrypts the persisted Always-On tunnel config, protecting saved passwords and subscriptions across restarts.
- **Foreground service & Always-On compliance:** `SaturnVpnService` calls `startForeground` with `FOREGROUND_SERVICE_TYPE_SPECIAL_USE` before inspecting config; on Always-On restarts (`android.net.VpnService`), it loads the Keystore-encrypted persisted config or stops cleanly with `STATE_FAILED` if unconfigured. Android 13+ may ask for `POST_NOTIFICATIONS`.
- **Credential hygiene:** reconnect metadata strips the VPN password; it is cleared on stop or revocation.
- **Network controls:** IPv6 toggle, disallowed-bypass tunneling while active plus a Settings shortcut to Android VPN settings (*Always-On VPN* / *Block connections without VPN*), `:port` DNS stripping with neutral fallback DNS (`1.1.1.1` / `1.0.0.1`), and socket protection via `VpnService.protect()`.
- **Native UI:** Home, Servers, Routing, Logs, and Settings tabs (Theme Dark/Light/System, Auto-reconnect, Stealth mode, Default transport, Allow IPv6, TUN MTU, Kill switch, Android VPN settings); confirmation dialogs for delete, server switch, and rule import; live stats via `SaturnClient.getStats()`; TalkBack labels and adaptive launcher icons.
- **Deep links:** share links and `saturn://v1` links are handled through the `VIEW` intent filter (`singleTask`).
- **TUN-only backend:** Android uses `VpnService`; the desktop proxy mode is not exposed on Android.

## Build the native engine

Installable APK/AAB builds need `libsaturn_android.so`, built from `saturn/crates/saturn-ffi` (SATURN v1.0.1). The libraries are generated locally and are not committed to the repository.

Prerequisites: a `saturn` checkout next to this repository (`../saturn`) or `SATURN_SRC=/path/to/saturn`, the Android NDK (found via `ANDROID_NDK_HOME` / `ANDROID_NDK_ROOT`, or the latest `$ANDROID_HOME/ndk/*` / `$ANDROID_SDK_ROOT/ndk/*`), Rust with the Android targets, and `cargo-ndk`:

```bash
# sibling saturn checkout next to this repo, or set SATURN_SRC=/path/to/saturn
git clone https://github.com/saturn-vpn/saturn.git ../saturn

rustup target add aarch64-linux-android x86_64-linux-android
cargo install cargo-ndk --locked

bash scripts/build-native.sh              # release: arm64-v8a + x86_64
# bash scripts/build-native.sh --debug    # faster debug build for the emulator
```

The script runs `cargo ndk --platform 24` for `arm64-v8a` and `x86_64`, renames the resulting `libsaturn_ffi.so` to `libsaturn_android.so`, and verifies both outputs are non-empty. Outputs:

- `src/Saturn.Android.App/libs/saturn/arm64-v8a/libsaturn_android.so`
- `src/Saturn.Android.App/libs/saturn/x86_64/libsaturn_android.so`

CI checks out `saturn` at `v1.0.1`, runs `scripts/build-native.sh`, and verifies that `libsaturn_android.so` is packaged in both APKs and the AAB. Native engine builds are not performed on Windows; run them on Linux/macOS or rely on CI.

## CI and emulator E2E

GitHub Actions builds the native engine, tests the portable layer, compiles and signs release APKs/AABs, and runs an emulator end-to-end workflow that routes HTTP traffic through `tun0` to a live Saturn endpoint. [Releases](https://github.com/saturn-vpn/saturn-client-android/releases)
