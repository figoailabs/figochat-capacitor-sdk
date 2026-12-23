import type { PluginListenerHandle } from '@capacitor/core';

/** Settings passed to `FigoChat.initialize`. */
export interface FigoChatOptions {
  /** API key from **API Keys** in the FigoChat admin (app.figolabs.ai). Sent as `Authorization: Bearer <apiKey>`. */
  apiKey: string;
  /** Assistant ID: **AI Chatbots** → your chatbot → **Assistant ID** in the admin. */
  assistantId: string;
  /**
   * Full name of the signed-in user. Leave `fullName`, `emailAddress` and `mobilePhone` empty when you don't know
   * the user: the chat then asks for them with a short form the user can skip.
   */
  fullName?: string;
  /** Email address of the signed-in user. */
  emailAddress?: string;
  /** Mobile phone of the signed-in user, in international format (e.g. +2348012345678). */
  mobilePhone?: string;
  /** Brand color for the header, user bubbles and buttons, as hex (e.g. `#F97316`). */
  primaryColor: string;
  /** API host. Defaults to `https://api.figolabs.ai`. */
  baseUrl?: string;
  /**
   * A message to send on the customer's behalf as soon as `initialize` runs, for example the question they typed
   * on your own screen. The reply and the thread are kept, so the chat opens with both and continues from there.
   */
  firstCustomerMessage?: string;
  /** When name, email and phone are all empty, ask the user for them first. Defaults to `true`. */
  askForDetails?: boolean;
  /** Country preselected in the details form's phone field, as an ISO code such as `NG` or `GB`. Defaults to `NG` (Nigeria). */
  defaultCountry?: string;
  /** Resume an earlier conversation with the value from `getThreadId()`. */
  threadId?: string;
  /** Most files per message. Defaults to 5. */
  maxFiles?: number;
  /** Largest file accepted, in megabytes. Defaults to 10. */
  maxFileSizeMB?: number;
  /** Send a transcribed voice note right away (true) or put the text in the input for editing (false). Defaults to true. */
  autoSendVoice?: boolean;
  /** Request timeout in milliseconds. Defaults to 120000. */
  timeout?: number;
}

/** The user's contact details. */
export interface FigoCustomerDetails {
  fullName: string;
  emailAddress: string;
  mobilePhone: string;
}

/** Payload of the `messageSent` and `messageReceived` events. */
export interface FigoChatMessageEvent {
  /** `messageSent`: the text the user sent. `messageReceived`: the reply as plain text (HTML stripped). */
  text: string;
}

export interface FigoChatPlugin {
  /**
   * Configures the SDK. Call it once, for example after the user signs in, and again whenever the user or the
   * settings change. Rejects with code `CONFIG` when a required value is missing or the color isn't hex.
   */
  initialize(options: FigoChatOptions): Promise<void>;

  /** Opens the native chat screen full screen. Rejects with code `NOT_INITIALIZED` before `initialize`. */
  open(): Promise<void>;

  /**
   * Sets the user's name, email and phone, for example once they sign in. Used for the rest of the conversation,
   * and closes the details form if it's showing.
   */
  setCustomerDetails(details: Partial<FigoCustomerDetails>): Promise<void>;

  /** The user's current name, email and phone (empty strings when unknown). */
  getCustomerDetails(): Promise<FigoCustomerDetails>;

  /** Thread ID of the current conversation, or `null` before the first reply. Save it to resume later. */
  getThreadId(): Promise<{ threadId: string | null }>;

  /** The next message starts a new conversation. */
  resetConversation(): Promise<void>;

  /** Clears the settings, e.g. when the user signs out. */
  logout(): Promise<void>;

  /** Fired when the API accepts the user's message. */
  addListener(eventName: 'messageSent', listenerFunc: (event: FigoChatMessageEvent) => void): Promise<PluginListenerHandle>;

  /** Fired for each assistant reply and each live agent message, with the reply as plain text. */
  addListener(eventName: 'messageReceived', listenerFunc: (event: FigoChatMessageEvent) => void): Promise<PluginListenerHandle>;

  /** Removes every listener added with `addListener`. */
  removeAllListeners(): Promise<void>;
}
