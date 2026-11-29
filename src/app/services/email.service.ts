import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs/internal/Observable';

@Injectable({
  providedIn: 'root'
})
export class EmailService {

  constructor(private httpclient : HttpClient) { }

  private apiUrl = "https://mailingapi-23a3c85446a4.herokuapp.com/api/email/send";

  sendEmail(emailData: { to: string; subject: string; body: string }): Observable<string> {
    // La API puede responder con texto plano: así un 200 no se trata como error al no ser JSON
    return this.httpclient.post(this.apiUrl, emailData, {
      headers: { 'Content-Type': 'application/json' },
      responseType: 'text',
    });
  }
}
