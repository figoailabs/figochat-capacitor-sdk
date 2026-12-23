import { registerPlugin } from '@capacitor/core';

import type { FigoChatPlugin } from './definitions';

/** FigoChat for Capacitor. Runs the native FigoChat SDK on iOS and Android. */
const FigoChat = registerPlugin<FigoChatPlugin>('FigoChat', {
  web: () => import('./web').then((m) => new m.FigoChatWeb()),
});

export * from './definitions';
export { FigoChat };
