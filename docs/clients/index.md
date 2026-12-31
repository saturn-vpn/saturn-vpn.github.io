---
description: Compare native Saturn VPN clients for Windows, macOS, Android, and iOS, share-link onboarding, subscription states, and official Releases links.
---

# Native Clients

All four Saturn clients share the portable **`.NET 10` core** ([`saturn-client-shared`](/clients/shared-core)), the same connection flow, and the same share-link format.

## Import once, connect with one button

You need a share link from your server owner, for example `https://vpn.example.com/s/<token>`.

1. **Open the link on your device.** In a browser it shows the Saturn invitation page. Tap **Open in Saturn**; the app opens and offers to add the profile.
2. **Or paste it manually.** Copy the share link (or a `saturn://v1?sub=...` link) and paste it into the app's add-server field. A direct `saturn://v1?...` link also works, but it is a one-time snapshot rather than an auto-updating subscription.
3. **Connect.** The app downloads the subscription, creates or updates the profile in place (opening the same link again does not create duplicates), shows the profile and one **Connect** button. Approve the system VPN permission on first use.

### What you should see

- The profile appears with the client name from the server and the server address from the subscription.
- The app refreshes the subscription immediately after import, and again on later launches or manual refresh.
- After tapping **Connect**, the tunnel comes up and the home screen shows the active server and connection state.

### Subscription states

| Situation | What the app does |
| --- | --- |
| Address, transport password, or certificate changes | Same link, same profile; the next refresh applies the new settings automatically |
| Client disabled by owner (`403`) | Marks the subscription revoked and blocks connection with a clear message |
| Link revoked, deleted, or unknown (`404`; also `401`/`410`) | Marks the subscription revoked and blocks connection; ask the owner for a new link |
| Temporary network failure or offline | Keeps using the last cached profile; does not mark the link revoked and retries refresh later |

A share link is a password: keep it out of screenshots and public chats.

## Platform matrix

Versions below are the source versions in each repository's `main` branch. Install files and checksums are published on each repository's Releases page.

| Feature | [Windows](/clients/windows) (`v2.0.1`) | [macOS](/clients/macos) (`v2.0.1`) | [Android](/clients/android) (`v2.0.1`) | [iOS](/clients/ios) (`v2.0.1`) |
| --- | --- | --- | --- | --- |
| **UI framework** | WPF (`net10.0-windows`) | Avalonia 11 (`net10.0`) | Native Android views (`net10.0-android`) | UIKit (`net10.0-ios`) |
| **Connection modes** | Apps & Web proxy; Whole Device TUN (Wintun, UAC) | Apps & Web proxy; Whole Device TUN (elevation prompt) | TUN only (`VpnService`) | TUN only (`NEPacketTunnelProvider`) |
| **Share-link import** | Yes | Yes | Yes | Yes |
| **Deep links** | Share link, `saturn://v1?sub=...`, direct `saturn://v1` | Same | Same | Same |
| **Secret storage** | Windows DPAPI | macOS Keychain | Android Keystore (AES-256-GCM) | iOS Keychain Sharing |
| **Kill switch** | Yes | Yes | Yes (`VpnService`) | Yes (On-Demand) |
| **Themes** | Dark / Light / System | Dark / Light / System | Dark / Light | Dark / Light |
| **Accessibility** | Tooltips, keyboard navigation | Labels, keyboard navigation | TalkBack labels | VoiceOver labels |

## Get the clients

Use the Releases pages rather than direct asset links; each release lists its files, checksums, and signing status.

- [Windows Client releases](https://github.com/saturn-vpn/saturn-client-windows/releases)
- [macOS Client releases](https://github.com/saturn-vpn/saturn-client-macos/releases)
- [Android Client releases](https://github.com/saturn-vpn/saturn-client-android/releases)
- [iOS Client releases](https://github.com/saturn-vpn/saturn-client-ios/releases)
- [Shared Core releases](https://github.com/saturn-vpn/saturn-client-shared/releases)

Platform-specific notes: [Windows](/clients/windows) · [macOS](/clients/macos) · [Android](/clients/android) · [iOS](/clients/ios) · [Shared Core](/clients/shared-core).
