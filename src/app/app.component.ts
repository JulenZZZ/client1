import { AfterViewInit, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { filter } from 'rxjs';
import { SeoService } from './services/seo.service';
// Solo los componentes de Flowbite que usa la web (carrusel, menú plegable y desplegable)
import { initCarousels } from 'flowbite/lib/esm/components/carousel';
import { initCollapses } from 'flowbite/lib/esm/components/collapse';
import { initDropdowns } from 'flowbite/lib/esm/components/dropdown';
import { NavbarComponent } from './navbar/navbar.component';
import { FooterComponent } from './footer/footer.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, FooterComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit, AfterViewInit {
  title = 'tailwind-project';

  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  private seo = inject(SeoService);
  /** Portada estática de index.html (fuera de Angular para que el LCP no espere al JS). */
  private hero = document.getElementById('hero-static');
  private initializedGallery: HTMLElement | null = null;

  constructor(private translateService: TranslateService) {
    const lang = localStorage.getItem('lang') || 'pl';
    this.translateService.setDefaultLang('pl');
    this.translateService.use(lang);
    document.documentElement.lang = lang === 'esp' ? 'es' : lang;
  }

  ngOnInit(): void {
    const sub = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(e => {
        const path = e.urlAfterRedirects.split(/[?#]/)[0];
        const isHome = path === '/' || path === '/home';
        this.seo.update(path);
        if (this.hero) this.hero.style.display = isHome ? '' : 'none';
        // El carrusel de la galería está en la home: se inicializa cuando se pinta
        // (solo una vez por cada vez que se pinta, para no duplicar eventos al navegar a #anclas)
        if (isHome) setTimeout(() => {
          const gallery = document.getElementById('gallery');
          if (gallery && gallery !== this.initializedGallery) {
            this.initializedGallery = gallery;
            initCarousels();
          }
        });
      });
    this.destroyRef.onDestroy(() => sub.unsubscribe());
  }

  ngAfterViewInit(): void {
    // Navbar (menú plegable y desplegable de servicios): siempre presente, se inicializa una sola vez
    initCollapses();
    initDropdowns();

    // Mantiene la portada justo debajo del navbar aunque cambie su altura (p. ej. menú móvil abierto)
    const nav = document.querySelector('nav');
    if (!nav || !this.hero) return;
    const hero = this.hero;
    const ro = new ResizeObserver(() => (hero.style.top = nav.offsetHeight + 'px'));
    ro.observe(nav);
    this.destroyRef.onDestroy(() => ro.disconnect());
  }
}
