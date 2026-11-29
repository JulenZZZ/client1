import { bootstrapApplication } from '@angular/platform-browser';
import { HttpClient, provideHttpClient } from '@angular/common/http';
import { importProvidersFrom } from '@angular/core';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { AppComponent } from './app/app.component';
import { routeConfig } from './app/app.routes';

export function createTranslateLoader(http: HttpClient) {
  // "?v=" evita que el navegador use traducciones antiguas en caché: súbelo al añadir claves nuevas
  return new TranslateHttpLoader(http, './assets/i18n/', '.json?v=3');
}

/**
 * Espera a que la portada estática (#hero-static en index.html) esté pintada antes de arrancar Angular,
 * para que el LCP no dependa de la ejecución del JS. Como máximo espera 2,5 s.
 */
function heroPainted(): Promise<void> {
  const wrapper = document.getElementById('hero-static');
  const img = wrapper?.querySelector('img');
  if (!wrapper || !img || wrapper.style.display === 'none') return Promise.resolve();
  const loaded = img.complete
    ? Promise.resolve()
    : new Promise<void>(resolve => {
        img.addEventListener('load', () => resolve(), { once: true });
        img.addEventListener('error', () => resolve(), { once: true });
      });
  const timeout = new Promise<void>(resolve => setTimeout(resolve, 2500));
  // Tras cargar, deja pasar un frame para que el navegador pinte la imagen.
  // (requestAnimationFrame no se ejecuta en pestañas en segundo plano: por eso el setTimeout de respaldo)
  return Promise.race([loaded, timeout]).then(
    () => new Promise<void>(resolve => {
      requestAnimationFrame(() => setTimeout(resolve));
      setTimeout(resolve, 100);
    })
  );
}

heroPainted().then(() => bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(routeConfig, withInMemoryScrolling({ scrollPositionRestoration: 'top', anchorScrolling: 'enabled' })),
    provideHttpClient(),
    importProvidersFrom(TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useFactory: createTranslateLoader,
        deps: [HttpClient]
      }
    })),
  ],
})).catch(err => console.error(err));
