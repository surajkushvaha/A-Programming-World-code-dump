import { isPlatformBrowser } from "@angular/common";
import { Inject, Injectable, Optional, PLATFORM_ID, REQUEST } from "@angular/core";
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from "@angular/router";

@Injectable()
export class AuthService {
    constructor(
        private router: Router,
        @Inject(PLATFORM_ID) private platformId: Object,
        @Optional() @Inject(REQUEST) private request: Request // Inject SSR request
    ) { }

    isAuthenticated(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
        // Simulate an authentication check
        console.log("Checking authentication for route:", route, "and state:", state);

        let sessionCookie: string | undefined;

        // SSR (server-side)
        if (!isPlatformBrowser(this.platformId) && this.request) {
            console.log('Running on server-side, checking session cookie from request headers.');
            console.log('Request headers:', this.request.headers);
            const cookies = this.parseCookies((this.request.headers as any).cookie || '');
            sessionCookie = cookies['session'];
            console.log('SSR session cookie:', sessionCookie);
        }

        // Browser-side
        if (isPlatformBrowser(this.platformId)) {
            const cookies = document.cookie.split(';');
            sessionCookie = cookies
                .map(c => c.trim().split('='))
                .find(([name]) => name === 'session')?.[1];
            console.log('Browser session cookie:', sessionCookie);
        }
        const skipAuthRoutes = ['login', 'signup', 'forgot-password'];
        if (route.routeConfig?.path && skipAuthRoutes.includes(route.routeConfig?.path)) {
            console.log("Already on a skip auth route, no need to redirect.");
            if (sessionCookie) {
                console.log("Session cookie found, redirecting to home.");
                this.router.navigate(['/']);
                return false; // Redirect to home if authenticated
            }
            return true; // Allow access to the login page
        }

        this.router.navigate(['/login'], {
            queryParams: {
                returnUrl: state.url
            }
        });
        return false; // Redirect to login if not authenticated
    }
    private parseCookies(cookieHeader: string): { [key: string]: string } {
        return cookieHeader.split(';').reduce((acc: any, cookie) => {
            const [key, val] = cookie.trim().split('=');
            if (key && val) acc[key] = decodeURIComponent(val);
            return acc;
        }, {});
    }
    hasRole(role: string) {
        return true;
    }
}