// import {
//   ApplicationConfig,
//   provideBrowserGlobalErrorListeners,
// } from '@angular/core';
// import { provideRouter } from '@angular/router';
// import { appRoutes } from './app.routes';

// export const appConfig: ApplicationConfig = {
//   providers: [provideBrowserGlobalErrorListeners(), provideRouter(appRoutes)],
// };

import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';

import { appRoutes } from './app.routes';
// import { tokenInterceptor } from './core/token.interceptor';
import { tokenInterceptor } from './core/auth/token.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(appRoutes),
    provideHttpClient(
      withInterceptors([tokenInterceptor])
    ),
  ],
};
