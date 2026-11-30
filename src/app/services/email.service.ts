import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs/internal/Observable';

@Injectable({
  providedIn: 'root'
})
export class EmailService {

  constructor(private httpclient : HttpClient) { }

  private baseUrl = "https://choreograf-mailing-api.azurewebsites.net";
  private apiUrl = `${this.baseUrl}/api/email/send`;
  private warmedUp = false;

  /** El plan gratuito de Azure duerme la API sin uso: se despierta antes de que el usuario pulse "Enviar". */
  warmUp(): void {
    if (this.warmedUp) return;
    this.warmedUp = true;
    fetch(this.baseUrl + '/', { mode: 'no-cors' }).catch(() => {});
  }

  sendEmail(emailData: { to: string; name: string; subject: string; body: string; website?: string }): Observable<string> {
    // La API puede responder con texto plano: así un 200 no se trata como error al no ser JSON
    return this.httpclient.post(this.apiUrl, emailData, {
      headers: { 'Content-Type': 'application/json' },
      responseType: 'text',
    });
  }
}
