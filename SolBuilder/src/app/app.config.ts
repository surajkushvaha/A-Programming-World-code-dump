import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideAnimations } from '@angular/platform-browser/animations';

import { routes } from './app.routes';
import { defaultToastConfig, TOAST_CONFIG_TOKEN } from './components/toast/toast.config';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(routes),
    provideAnimations(), // 👈 or provideNoopAnimations() if you want them disabled
    { provide: TOAST_CONFIG_TOKEN, useValue: defaultToastConfig }
  ]
};
