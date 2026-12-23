# Changelog

## 2.4.1

Uses the FigoChat iOS and Android SDKs 2.4.1:

- iOS: calling `initialize` again for the same assistant and the same customer details continues the conversation's thread (within the hour) for customers with details too, as on Android.
- A reply that arrives after `resetConversation()` no longer brings the old thread back: the next message starts a new conversation.

## 2.4.0

Uses the FigoChat iOS and Android SDKs 2.4.0:

- A conversation lasts while the app runs and at most one hour after its last message. Then the thread and the details typed into the form are cleared and the form shows again. Form details are no longer saved on the device, and details saved by earlier versions are deleted.
- Reopening the chat screen during a conversation shows its earlier messages again (user on the right, assistant on the left).

## 2.3.0

Uses the FigoChat iOS and Android SDKs 2.3.0:

- The details form shows a checkbox, *I have read and agreed to the Terms, conditions, and privacy policy*, when the company has both a terms link and a privacy policy link. **Start chat** stays disabled until it's ticked.
- The phone field's country now defaults to Nigeria instead of the device region. `defaultCountry` still overrides it.
- The chatbot's disclaimer message shows in small text above *Powered by Figo AI Labs*.

## 2.2.0

- Uses the FigoChat iOS and Android SDKs 2.2.0: files sent without text appear on their own, without a "Please review the attached file." caption.

## 2.1.0

- `fullName`, `emailAddress` and `mobilePhone` are now optional. When all three are empty, the chat opens with a short form asking for them, with a searchable country-code picker for the phone number. The user can skip it.
- Details entered in the form are used exactly as if they'd been passed to `initialize`, and are remembered on the device. A skip lasts until the app restarts. `logout` forgets both.
- `firstCustomerMessage` waits until the form is submitted or skipped, so it's sent with the user's details.
- New options `askForDetails` (set `false` to chat anonymously without the form) and `defaultCountry`.
- Uses the native FigoChat SDKs 2.1.0.
- New `FigoChat.setCustomerDetails()` and `FigoChat.getCustomerDetails()`.

## 2.0.0

- **Breaking:** `title` and `welcomeMessage` are removed from `initialize`. The header title, welcome message and waiting message now come from the chatbot's settings in the FigoChat admin (**Persona** or **Name**, **Welcome Message**, **Choose a Waiting Message**), loaded from the new `GET /api/v1/sdk/assistant/{assistantId}` API.
- New `firstCustomerMessage` option: sent for the customer as soon as `initialize` runs. The chat opens with it and its reply, and continues the same thread.
- While a reply is on its way, the chatbot's waiting message shows on the left with animated dots.
- Uses the native FigoChat SDKs 2.0.0 (figochat-ios and figochat-android).

## 1.1.0

- First release: FigoChat for Capacitor 8 (Ionic Angular, React, Vue).
- `initialize`, `open`, `getThreadId`, `resetConversation`, `logout`.
- `messageSent` and `messageReceived` events.
- Uses the native FigoChat SDKs 1.1.0: iOS through Swift Package Manager from github.com/figoailabs/figochat-ios, Android through JitPack from github.com/figoailabs/figochat-android.
