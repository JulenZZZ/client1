import { Component, OnInit } from "@angular/core";
import { RouterModule } from '@angular/router';
import { TranslateModule, TranslateService } from "@ngx-translate/core";

@Component({
    selector: 'navbar-component',
    standalone: true,
    imports: [TranslateModule,RouterModule],
    templateUrl: './navbar.component.html'

  })

  export class NavbarComponent implements OnInit {

    lang:string = '';

    constructor(private translateService:TranslateService){
        
    }

    ngOnInit(): void {
        this.lang = localStorage.getItem('lang') || 'pl';
    }

    ChangeLang(lang:any){
        const selectedLanguage = lang.target.value;

        localStorage.setItem('lang', selectedLanguage);

        this.translateService.use(selectedLanguage);
        document.documentElement.lang = selectedLanguage === 'esp' ? 'es' : selectedLanguage;
    }
  }