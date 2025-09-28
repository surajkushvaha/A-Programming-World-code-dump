import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: '',
        loadComponent: () => import('./home/home.component').then((m) => m.HomeComponent)
    },
    {
        path: 'feature',
        loadComponent: () => import('./feature/feature.component').then((m) => m.FeatureComponent)
    },
    {
        path: 'enterprise',
        loadComponent: () => import('./enterprise/enterprise.component').then((m) => m.EnterpriseComponent)
    },
    {
        path: 'about',
        loadComponent: () => import('./about/about.component').then((m) => m.AboutComponent)
    },
    {
        path: 'bookademo',
        loadComponent: () => import('./book-a-demo/book-a-demo.component').then((m) => m.BookADemoComponent)
    },

];
