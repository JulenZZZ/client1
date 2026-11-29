import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import seo from '../seo.json';

const SITE = 'https://www.choreografkrakow.pl';

/** Título, descripción y canonical de cada página (los textos están en seo.json). */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private title = inject(Title);
  private meta = inject(Meta);
  private document = inject(DOCUMENT);

  update(path: string): void {
    const clean = path.replace(/\/+$/, '') || '/';
    const route = (clean in seo ? clean : '/') as keyof typeof seo;
    const { title, description } = seo[route];
    this.title.setTitle(title);
    this.meta.updateTag({ name: 'description', content: description });
    this.document.querySelector('link[rel="canonical"]')?.setAttribute('href', SITE + route);
  }
}
