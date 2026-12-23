# FigoChat for Capacitor

Add a Figo AI assistant chat to **Ionic and Capacitor apps** (Angular, React, Vue or plain JavaScript). Users can type, send voice notes and upload photos or files (images are read with OCR), and live agent replies appear in the same chat. The screen uses your brand color.

The plugin opens the native chat screen from the [FigoChat iOS SDK](https://github.com/figoailabs/figochat-ios) and [FigoChat Android SDK](https://github.com/figoailabs/figochat-android). It doesn't run in a browser.

- **Capacitor 8**
- **iOS 16+**, Swift Package Manager (the default for new Capacitor 8 apps)
- **Android 8.0+** (API 26)

## Before you start

You need an **API key** and an **assistant ID** from the FigoChat admin at [app.figolabs.ai](https://app.figolabs.ai):

- **API key:** click **API Keys** in the sidebar, then **Create API Key**. Copy the key right away: it's shown only once.
- **Assistant ID:** click **AI Chatbots** in the sidebar, open your chatbot, and copy its **Assistant ID**.

The company also needs at least 0.02 AI credits (see **Billing**).

## Install

```bash
npm install @figoailabs/figochat-capacitor
```

```bash
npx cap sync
```

### iOS

1. In Xcode, set the app target's **Minimum Deployments** to **iOS 16.0** or later (Capacitor's default is 15.0). Then run `npx cap sync ios` again.
2. Add the microphone description to `ios/App/App/Info.plist`:

   ```xml
   <key>NSMicrophoneUsageDescription</key>
   <string>Record voice messages for chat.</string>
   ```

The plugin needs Swift Package Manager. If your iOS project still uses CocoaPods (a `Podfile` in `ios/App`), migrate it first with `npx cap spm-migration-assistant`.

### Android

1. In `android/variables.gradle`, set `minSdkVersion = 26`.
2. In `android/build.gradle`, add JitPack to `allprojects.repositories`:

   ```groovy
   allprojects {
       repositories {
           google()
           mavenCentral()
           maven { url 'https://jitpack.io' }
       }
   }
   ```

The SDK's manifest already declares the internet and microphone permissions and the chat screen. The microphone permission is requested the first time the user taps the mic.

## Use

```ts
import { FigoChat } from '@figoailabs/figochat-capacitor';

// once, for example after the user signs in
await FigoChat.initialize({
  apiKey: 'YOUR_API_KEY',
  assistantId: 'YOUR_ASSISTANT_ID',
  fullName: 'Ada Lovelace',
  emailAddress: 'ada@example.com',
  mobilePhone: '+2348012345678',
  primaryColor: '#F97316',
  // optional: send the customer's first question for them
  firstCustomerMessage: 'Where is my order #1042?',
});

// from a button
await FigoChat.open();
```

### Angular service

```ts
import { Injectable } from '@angular/core';
import type { PluginListenerHandle } from '@capacitor/core';
import { FigoChat } from '@figoailabs/figochat-capacitor';

@Injectable({ providedIn: 'root' })
export class ChatService {
  private handles: PluginListenerHandle[] = [];

  async start(user: { name: string; email: string; phone: string }) {
    await FigoChat.initialize({
      apiKey: 'YOUR_API_KEY',
      assistantId: 'YOUR_ASSISTANT_ID',
      fullName: user.name,
      emailAddress: user.email,
      mobilePhone: user.phone,
      primaryColor: '#F97316',
    });
    this.handles.push(
      await FigoChat.addListener('messageSent', (e) => console.log('User:', e.text)),
      await FigoChat.addListener('messageReceived', (e) => console.log('Assistant:', e.text)),
    );
  }

  open() {
    return FigoChat.open();
  }

  async stop() {
    await Promise.all(this.handles.map((h) => h.remove()));
    await FigoChat.logout();
  }
}
```

**Users you don't know:** leave `fullName`, `emailAddress` and `mobilePhone` out and the chat asks for them with a short form (name, email, phone with a searchable country-code picker) that the user can skip. Submitted details are used as if passed to `initialize` for the current conversation only: a conversation lasts while the app runs and at most one hour after its last message, then the thread and the typed details are cleared and the next person gets an empty form. Reopening the chat screen during a conversation shows its earlier messages again. `logout` ends it. Set `askForDetails: false` to skip the form, `defaultCountry` to preselect a country, and call `setCustomerDetails` when the user signs in later. If your company has both a **Terms and Condition Link** and a **Privacy Policy Link** (FigoChat admin → **Settings**), the form shows a checkbox, *I have read and agreed to the Terms, conditions, and privacy policy*, that must be ticked before **Start chat** works. The phone field defaults to Nigeria. The chatbot's **Disclaimer Message** from the admin shows in small text above *Powered by Figo AI Labs*.

## API

| Method | Description |
|---|---|
| `initialize(options)` | Configures the SDK. Call it once and again whenever the user or settings change. |
| `open()` | Opens the native chat screen full screen. |
| `getThreadId()` | `{ threadId }` of the current conversation, or `null` before the first reply. Save it to resume later with `initialize({ threadId })`. |
| `setCustomerDetails({ fullName, emailAddress, mobilePhone })` | Sets the user's details, e.g. when they sign in. Closes the details form if it's showing. |
| `getCustomerDetails()` | The user's current name, email and phone (empty when unknown). |
| `resetConversation()` | The next message starts a new conversation. |
| `logout()` | Clears the settings, e.g. when the user signs out. |
| `addListener('messageSent', fn)` | Fired when the API accepts the user's message; `fn({ text })` gets the text the user sent. |
| `addListener('messageReceived', fn)` | Fired for each assistant reply and each live agent message; `fn({ text })` gets the reply as plain text. |
| `removeAllListeners()` | Removes every listener. |

### `initialize` options

| Option | Required | Description |
|---|---|---|
| `apiKey` | ✓ | API key from **API Keys** in the FigoChat admin |
| `assistantId` | ✓ | **AI Chatbots** → your chatbot → **Assistant ID** |
| `fullName`, `emailAddress`, `mobilePhone` | | The signed-in user; phone in international format. Leave all three empty to show the details form |
| `askForDetails` | | Show the details form when name, email and phone are empty. Defaults to `true` |
| `defaultCountry` | | Country preselected in the form's phone field, e.g. `GH`. Defaults to `NG` (Nigeria) |
| `primaryColor` | ✓ | Brand color as hex, e.g. `#F97316` |
| `firstCustomerMessage` | | Sent for the customer as soon as `initialize` runs; the chat opens with it and its reply |
| `threadId` | | Resume an earlier conversation |
| `maxFiles` | | Most files per message. Defaults to 5 |
| `maxFileSizeMB` | | Largest file. Defaults to 10 |
| `autoSendVoice` | | Send a transcribed voice note right away. Defaults to `true` |
| `timeout` | | Request timeout in milliseconds. Defaults to 120000 |
| `baseUrl` | | API host. Defaults to `https://api.figolabs.ai` |

The header title, welcome message and waiting message come from the chatbot's settings in the FigoChat admin (**AI Chatbots** → your chatbot → **Edit**: **Persona** or **Name**, **Welcome Message**, **Choose a Waiting Message**), so they aren't passed to `initialize`. `firstCustomerMessage` is sent for the customer straight away; the chat opens with it and its reply, and continues the same thread.


### Errors

Calls reject with a `code`:

| Code | When |
|---|---|
| `CONFIG` | `initialize` is missing a required value, or `primaryColor` isn't hex |
| `NOT_INITIALIZED` | `open` was called before `initialize` |
| `UNIMPLEMENTED` | Called in a browser (for example `ionic serve`) |

Inside the chat, users see friendly messages, such as "Chat isn't available right now. Please try again later." for a bad key or no credits. Technical details are never shown to them.

## What the chat does

- Assistant replies arrive as HTML and are shown as formatted text: bold, italics, lists and tappable links.
- Voice notes: tap the mic, speak, tap stop. The screen shows "Processing your voice message…" and then sends the text.
- Files and photos upload as soon as they're picked and go with the next message.
- Live agents (Tawk.to, Zoho SalesIQ, FreshChat) reply in the same chat.
- The chatbot's disclaimer message, if it has one, shows in small text above the footer.
- A small "Powered by Figo AI Labs" footer links to [figolabs.ai](https://figolabs.ai).

## API key security

The API key ships inside your app, so anyone who unpacks the app can read it and spend your credits. Create a key just for the app under **API Keys** in the FigoChat admin. Keys expire 3 years after they're created. If a key leaks, delete it there and ship an update with a new key. For stronger protection, have your backend hand the key to the app after the user signs in.

## License

MIT
