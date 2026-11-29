import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';

export const routeConfig: Routes = [
  { path: '', component: HomeComponent },
  { path: 'home', component: HomeComponent },
  { path: 'event', loadComponent: () => import('./servicios/events/events.component').then(m => m.EventsComponent) },
  { path: 'classes', loadComponent: () => import('./servicios/classes/classes.component').then(m => m.ClassesComponent) },
  { path: 'dance', loadComponent: () => import('./servicios/dance/dance.component').then(m => m.DanceComponent) },
  { path: '**', redirectTo: '' }
];
