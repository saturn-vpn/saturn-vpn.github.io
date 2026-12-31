---
description: Local build, lint, test, and native mobile engine commands plus release and line-ending conventions across all Saturn repositories.
---

# Contributing & Building

Contributions are welcome across every **Saturn** repository. Please read our [Code of Conduct](https://github.com/saturn-vpn/.github/blob/main/CODE_OF_CONDUCT.md) and [Contributing Guidelines](https://github.com/saturn-vpn/.github/blob/main/CONTRIBUTING.md) before opening a pull request.

## Local build and test commands

### SATURN Protocol (Rust)

```bash
git clone https://github.com/saturn-vpn/saturn.git
cd saturn
cargo fmt --all -- --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace --locked
```

### Control Panel (`saturn-panel` — Python & Go)

```bash
git clone https://github.com/saturn-vpn/saturn-panel.git
cd saturn-panel

# Python tests
python3 -m unittest discover -s tests

# Go saturn-server-panel
cd saturn-server-panel
gofmt -l .
go vet ./...
go test -race ./...
```

### Shared Core & Clients (.NET 10)

```bash
git clone --recursive https://github.com/saturn-vpn/saturn-client-windows.git # or macos/android/ios
cd saturn-client-windows
python3 shared/scripts/check-ui-contract.py --repo .
dotnet build -c Release
dotnet test -c Release --no-build
```

### Native mobile engine builds (Android / iOS)

- **Android** (`saturn-client-android`): put a `saturn` checkout at `../saturn` or set `SATURN_SRC`, install the Android NDK, the `aarch64-linux-android` and `x86_64-linux-android` Rust targets, and `cargo-ndk` (`cargo install cargo-ndk --locked`), then run `bash scripts/build-native.sh` (or `--debug`). It writes `libsaturn_android.so` into `src/Saturn.Android.App/libs/saturn/{arm64-v8a,x86_64}/`.
- **iOS** (`saturn-client-ios`, macOS + Xcode only): put `saturn` at `../saturn` or set `SATURN_SRC`, install the `aarch64-apple-ios`, `aarch64-apple-ios-sim`, and `x86_64-apple-ios` Rust targets, run `bash scripts/build-ffi.sh` to create `third_party/saturn/SaturnCore.xcframework`, then run `bash scripts/build-extension.sh`.
- CI checks out `saturn` at `v1.0.1`, runs these scripts automatically, and verifies that `libsaturn_android.so` is packaged in APKs/AAB. Native engine builds are not performed on Windows; use Linux/macOS or CI.

### Documentation Site (VitePress)

```bash
git clone https://github.com/saturn-vpn/saturn-vpn.github.io.git
cd saturn-vpn.github.io
npm install
npm run docs:dev
npm run docs:check-links
npm run docs:build
```

`docs:check-links` validates relative Markdown links, root-relative docs paths, and heading anchors. The deploy workflow runs it before `docs:build`.

## Conventions

- **Line endings:** Enforce LF on `.sh`, `.py`, `.yml`, `.mjs`, `.java`, `.swift`, `.plist`, `.entitlements`, `.pro`, and `.go`. Run `git diff --check` before committing.
- **Release tags:**
  - `saturn-panel`: UTC date format `YY.MM.DD` (matches the `VERSION` file).
  - `saturn` (`v1.0.1`), clients and shared core (`2.0.1`): SemVer `vX.Y.Z` / `X.Y.Z` matching `Cargo.toml` / `Directory.Build.props`.
- **Client release assets:** the client release workflows publish artifacts under the `saturn-client-<platform>-...` naming convention — for example `saturn-client-windows-win-x64.zip`, `saturn-client-macos-osx-{arm64,x64}.zip`, `saturn-client-android-{arm64.apk,x64.apk,arm64.aab}`, and `saturn-client-ios-{simulator-arm64.zip,unsigned.ipa}` — together with `SHA256SUMS.txt`.
- **Organization and links:** canonical source and release links use `github.com/saturn-vpn`; the documentation site is `https://saturn-vpn.github.io/`. Do not hard-code release asset filenames in guides; link to the repository's Releases page instead.
- **Versions:** describe the version present in `main` and point readers to Releases for downloadable artifacts. Do not promise unpublished builds.
- **Security:** Never commit secrets, keystores, share-link tokens, or real user configs. Report vulnerabilities privately per [SECURITY.md](https://github.com/saturn-vpn/.github/blob/main/SECURITY.md).
