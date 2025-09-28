import { Routes } from '@angular/router';

export const routes: Routes = [
    { path: '', redirectTo: 'home', pathMatch: 'full' },
    { path: 'home', loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent) },
    // { path: 'about', loadComponent: () => import('./components/about/about.component').then(m => m.AboutComponent) },
    // { path: 'contact', loadComponent: () => import('./components/contact/contact.component').then(m => m.ContactComponent) },
    { path: 'create', loadComponent: () => import('./pages/create/create.component').then(m => m.CreateComponent) },
    // { path: 'settings', loadComponent: () => import('./components/settings/settings.component').then(m => m.SettingsComponent) },
    // { path: 'profile', loadComponent: () => import('./components/profile/profile.component').then(m => m.ProfileComponent) },
    // { path: 'messages', loadComponent: () => import('./components/messages/messages.component').then(m => m.MessagesComponent) },
    // { path: 'notifications', loadComponent: () => import('./components/notifications/notifications.component').then(m => m.NotificationsComponent) },
];
