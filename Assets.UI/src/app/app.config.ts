import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, isDevMode, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import { provideStore } from '@ngrx/store';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { errorInterceptor } from './core/interceptors/error.interceptor';
import { AuthEffects } from './core/state/auth/auth.effects';
import { authFeature } from './core/state/auth/auth.reducer';
import { scopeFeature } from './core/state/scope/scope.reducer';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
    provideStore(
      {
        [authFeature.name]: authFeature.reducer,
        [scopeFeature.name]: scopeFeature.reducer,
      },
      {
        runtimeChecks: {
          strictStateImmutability: isDevMode(),
          strictActionImmutability: isDevMode(),
          strictStateSerializability: isDevMode(),
          // Image upload actions carry browser File objects which are not JSON-serializable.
          strictActionSerializability: false,
          // Angular 21 runs without zone.js (zoneless), so actions execute outside NgZone.
          strictActionWithinNgZone: false,
          strictActionTypeUniqueness: isDevMode(),
        },
      },
    ),
    provideEffects([AuthEffects]),
    ...(isDevMode()
      ? [
          provideStoreDevtools({
            maxAge: 25,
            logOnly: false,
          }),
        ]
      : []),
  ],
};
