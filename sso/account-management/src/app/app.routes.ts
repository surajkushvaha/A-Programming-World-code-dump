import { Routes } from '@angular/router';
import { adminChildGuard, authGuard } from './guards/auth.guard';
import { Login } from './pages/login/login';
import { Signup } from './pages/signup/signup';
import { Home } from './pages/home/home';
import { Profile } from './pages/home/profile/profile';
import { ForgotPassword } from './pages/forgot-password/forgot-password';

export const routes: Routes = [
    {
        path: '',
        redirectTo: 'account',
        pathMatch: 'full'
    },
    {
        path: 'login',
        component: Login,
        canActivate: [authGuard],
    },
    {
        path: 'signup',
        component: Signup,
        canActivate: [authGuard]
    },
    {
        path: 'forgot-password',
        component: ForgotPassword,
        canActivate: [authGuard]
    },
    {
        path: 'account',
        component: Home,
        children: [
            {
                path: '',
                redirectTo: 'profile',
                pathMatch: 'full'
            },
            {
                path: 'profile',
                component: Profile
            },
            // {
            //     path: 'organization',
            //     canActivate: [adminChildGuard]
            // },
            // {
            //     path: 'subscription',
            //     canActivate:
            // }
        ],
        canActivate: [authGuard]
    }
];
