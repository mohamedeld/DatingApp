import { ApplicationConfig, DOCUMENT, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding, withViewTransitions } from '@angular/router';
import { routes } from './app.routes';
import { InitService } from '../core/services/core/services/init-service';
import { lastValueFrom } from 'rxjs';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { errorInterceptor } from '../core/interceptors/core/interceptors/error-interceptor';
import { jwtTokenInterceptor } from '../core/interceptors/core/interceptors/jwt-token-interceptor';
import { loadingInterceptor } from '../core/interceptors/core/interceptors/loading-interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withViewTransitions(), withComponentInputBinding()),
    provideHttpClient(withInterceptors([errorInterceptor, jwtTokenInterceptor, loadingInterceptor])),
    provideAppInitializer(async () => {
      const initService = inject(InitService);
      const document = inject(DOCUMENT);
      try {
        return lastValueFrom(initService.init())
      } finally {
        const splash = document.getElementById("initial-splash")
        if (splash) {
          splash.remove()
        }
      }
    })
  ]
};
