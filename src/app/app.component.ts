import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { initFlowbite } from 'flowbite';
import { NavbarComponent } from './navbar/navbar.component';
import { FooterComponent } from './footer/footer.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, FooterComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  title = 'tailwind-project';

  constructor(private translateService: TranslateService) {
    const lang = localStorage.getItem('lang') || 'pl';
    this.translateService.setDefaultLang('pl');
    this.translateService.use(lang);
    document.documentElement.lang = lang === 'esp' ? 'es' : lang;
  }

  ngOnInit(): void {
    initFlowbite();
  }
}
