import { WebPlugin } from '@capacitor/core';

import type { FigoChatOptions, FigoChatPlugin, FigoCustomerDetails } from './definitions';

const UNAVAILABLE = 'FigoChat runs on iOS and Android only. It is not available in the browser.';

/** In the browser (e.g. `ionic serve`) every call rejects with code `UNIMPLEMENTED`. */
export class FigoChatWeb extends WebPlugin implements FigoChatPlugin {
  async initialize(_options: FigoChatOptions): Promise<void> {
    throw this.unimplemented(UNAVAILABLE);
  }

  async open(): Promise<void> {
    throw this.unimplemented(UNAVAILABLE);
  }

  async setCustomerDetails(_details: Partial<FigoCustomerDetails>): Promise<void> {
    throw this.unimplemented(UNAVAILABLE);
  }

  async getCustomerDetails(): Promise<FigoCustomerDetails> {
    throw this.unimplemented(UNAVAILABLE);
  }

  async getThreadId(): Promise<{ threadId: string | null }> {
    throw this.unimplemented(UNAVAILABLE);
  }

  async resetConversation(): Promise<void> {
    throw this.unimplemented(UNAVAILABLE);
  }

  async logout(): Promise<void> {
    throw this.unimplemented(UNAVAILABLE);
  }
}
