import { AfterViewInit, Component, OnDestroy } from "@angular/core";
import { FormsModule, ReactiveFormsModule,FormGroup, FormControl, Validators, FormBuilder } from "@angular/forms";
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { RouterModule, RouterOutlet } from "@angular/router";
import { EmailService } from "../services/email.service";
import { CommonModule } from "@angular/common";
import { showAlert } from '../services/alert.service';
@Component({
    selector: 'footer-component',
    standalone: true,
    imports: [RouterModule,FormsModule,TranslateModule,CommonModule,ReactiveFormsModule ],
    templateUrl: './footer.component.html'

  })

export class FooterComponent implements AfterViewInit, OnDestroy {
    private observer?: IntersectionObserver;
    title='footer-component';
    emailForm!: FormGroup;
    year = new Date().getFullYear();
    sending = false;

    /** El campo se marca en rojo solo después de que el usuario lo haya tocado. */
    invalid(name: string): boolean {
      const c = this.emailForm.get(name);
      return !!c && c.invalid && c.touched;
    }
    
    constructor(private emailService: EmailService, private translate: TranslateService) {}

    ngOnInit(): void{
      this.emailForm = new FormGroup({
        to: new FormControl('', [Validators.required, Validators.email]),
        name: new FormControl('', Validators.required),
        subject: new FormControl('', Validators.required),
        body: new FormControl('', Validators.required),
        website: new FormControl(''), // honeypot anti-spam: oculto, los humanos lo dejan vacío
      });
    }
    

    ngAfterViewInit(): void {
      // Despierta la API cuando el formulario está a punto de verse
      const form = document.getElementById('contacto');
      if (!form || !('IntersectionObserver' in window)) return this.emailService.warmUp();
      this.observer = new IntersectionObserver(entries => {
        if (entries.some(e => e.isIntersecting)) {
          this.emailService.warmUp();
          this.observer?.disconnect();
        }
      }, { rootMargin: '1500px 0px' });
      this.observer.observe(form);
    }

    ngOnDestroy(): void {
      this.observer?.disconnect();
    }

    onSubmit(): void {
      if (this.emailForm.invalid || this.sending) return;
      this.sending = true;
      this.emailService.sendEmail(this.emailForm.value).subscribe({
        next: () => {
          this.sending = false;
          this.emailForm.reset();
          this.alert('success');
        },
        error: (error) => {
          // Se conserva lo escrito para que el usuario pueda reintentarlo o copiarlo
          this.sending = false;
          console.error('Error al enviar el email:', error);
          this.alert('error');
        },
      });
    }

    private alert(kind: 'success' | 'error'): void {
      const t = this.translate.instant([`contact.${kind}Title`, `contact.${kind}Text`]);
      showAlert(t[`contact.${kind}Title`], t[`contact.${kind}Text`], kind);
    }
}
