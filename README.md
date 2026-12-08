# DevCon

**A cross-platform device-control client with a shared browser interface, native mobile and desktop shells, and a pairing-oriented security model.**

DevCon explores how one interface can work across Android, Windows, and iPadOS while preserving clear boundaries between discovery, pairing, sessions, capabilities, and sensitive actions.

[Try the interactive demo](https://devcon-demo-git-demo-hypers-projects-e55131ba.vercel.app) · [Read the protocol](docs/PROTOCOL.md) · [Build it yourself](#build-the-native-clients)

![DevCon's interactive device dashboard](docs/demo-preview.png)

## Walk through the product

The hosted demo runs entirely in your browser with fictional devices, generated imagery, synthetic documents, contacts, notifications, and coarse fictional map locations.

**Demo password: `demo123`** — this is a walkthrough credential, not an account password.

1. Open **Phone · Demo A** and unlock it with `demo123`.
2. Inspect its battery, network, storage, and paired-device state.
3. Open **Show screen**: launch the Notes, Messages, Photos or Settings app, type into the note, reply to a sample thread and toggle a setting.
4. Browse files, preview generated images, and try an in-memory upload.
5. Explore messages, contacts, notifications, applications, and location history.
6. Switch to **Laptop · Demo B**, open **Screen**, and use the taskbar: edit Notepad, open the sample folder, or type `help`, `dir`, `date`, `echo` or `clear` in the simulated terminal.

**Nothing is sent to a real device, private network, account, or private API.** Closing or refreshing the tab discards changes. Uploaded files are held only in the browser's current memory; they do not reach an external file system.

## Why this project is useful

| Area | What it demonstrates |
|---|---|
| Shared product UI | A common HTML/CSS/JavaScript shell used by multiple native wrappers |
| Cross-platform shells | Android/Kotlin, Windows/C#, and iPadOS/Swift code |
| Pairing and sessions | Discovery, explicit pairing, authenticated sessions, and capability-aware access |
| Sensitive actions | Step-up confirmation and audit trails for actions that need additional scrutiny |
| Device features | File operations, photos, contacts, messages, notifications, location, apps, and screen-oriented workflows |
| Browser validation | A complete in-browser adapter for testing UI flows without exposing physical devices or credentials |

## Architecture

```text
                 ┌──────────────────────────────┐
                 │ Shared HTML/CSS/JS interface │
                 └───────────────┬──────────────┘
                                 │
              ┌──────────────────┼──────────────────┐
              │                  │                  │
       ┌──────▼──────┐    ┌──────▼──────┐    ┌─────▼──────┐
       │ Android host │    │ Windows host │    │ iPad client │
       │ Kotlin       │    │ C# / .NET    │    │ Swift       │
       └──────┬──────┘    └──────┬──────┘    └─────┬──────┘
              └──────────────────┼──────────────────┘
                                 │
                    Pairing + authenticated protocol
                                 │
                     Private-network device access
```

The shared client selects the appropriate native bridge when embedded in a supported shell. In the separate public demo branch, the only available adapter is the isolated local demo adapter—never a native device bridge. `ui/js/demo-screen.js` supplies interactive phone and desktop sample surfaces; they are browser drawings, not captured device footage, and do not replace physical-device testing.

## Run the browser demo locally

No account, backend, Tailscale network, or device is required.

### Python

```bash
cd ui
python3 -m http.server 4173 --bind 127.0.0.1
```

On Windows, use `py -m http.server 4173 --bind 127.0.0.1` when `python3` is unavailable.

Open **http://127.0.0.1:4173**. Use **`demo123`** when a sample device asks for its demo password.

For normal development against real devices, use the native bridges documented under [Native clients](#build-the-native-clients). The hosted branch has private-network access deliberately disabled.

## Build the native clients

Requirements vary by platform. You must supply your own device configuration, certificates where required, and any Apple signing identity. None is included in this release.

### Android

- JDK 17
- Gradle 8.14.3
- Android SDK 36

```bash
cd android
gradle assembleDebug --no-daemon
```

The build downloads its declared native components using checksum verification. Review Gradle scripts before running any native build.

### Windows

- .NET 10 SDK with Windows targeting support
- WebView2 Runtime on machines that run the app

```bash
dotnet publish windows/DevCon.csproj -c Release -r win-x64
```

A Windows workstation is required to exercise the native host and device behavior. A Linux WebView build is not claimed.

### iPadOS

- macOS with Xcode
- XcodeGen

```bash
cd ios
xcodegen
xcodebuild \
  -project DevCon.xcodeproj \
  -scheme DevCon \
  -configuration Debug \
  -destination 'generic/platform=iOS Simulator' \
  CODE_SIGNING_ALLOWED=NO \
  build
```

`ios/App/Secrets.swift` is a new, safe public placeholder, not the original configuration. It deliberately reports that saved-password/biometric storage is unavailable. Replace its placeholder methods with your own Keychain implementation for a private build; keep real credentials and signing identities out of source control.

The demo and its screenshots do not claim physical-device validation, production Apple signing, or an App Store release.

## Repository map

```text
ui/               Shared browser client and synthetic browser demo adapter
android/          Android / Kotlin host and client
windows/          Windows / C# host and client
ios/              iPadOS / Swift client and safe credential placeholder
docs/             Protocol, platform notes, and product preview
.github/          Reproducible public browser checks
tests/            Browser and demo-adapter verification
vercel.json       Static hosting configuration (demo branch)
```

## Verification

With Node.js 22 or newer:

```bash
npm ci
npx playwright install chromium
npm test
```

The five browser tests start a temporary loopback-only server and check the sample dashboard, demo unlock and rejected password, feature navigation, in-memory file upload, phone app launching and input, settings toggles, laptop taskbar navigation, terminal commands and editable notes. Tests use the original normalised pointer and keyboard event boundary and also capture the two device screens. The suite monitors outbound requests: requests to real devices or external backends cause a failure.

Run the tests on every change. **Do not describe the simulated demo as production validation.** Native builds and physical-device checks remain separate steps.

## Configuration and security

- No live credentials, personal vault entries, account tokens, private deployment domains, or production device configurations are included.
- Browser fixtures use fictional names, documentation-reserved IP addresses, reserved phone numbers, synthetic documents, and generated imagery.
- Demo actions mutate only temporary browser state. Sensitive actions in the hosted demo do not contact a real endpoint.
- Production deployment requires your own private network addresses, key material, and signing configuration.
- Use unique credentials when deploying real hosts. **Never reuse `demo123`.**
- Review [docs/PROTOCOL.md](docs/PROTOCOL.md) before attempting to expose or connect real devices. The hosted demo cannot and should not replace a security review.

## Product links

- [Interactive synthetic demo](https://devcon-demo-git-demo-hypers-projects-e55131ba.vercel.app)
- [Protocol](docs/PROTOCOL.md)
- [iPad bridge notes](ios/BRIDGE.md)
- [Verification workflow](.github/workflows/demo.yml)
