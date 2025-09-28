import { Injectable } from "@angular/core";

@Injectable({
    providedIn: 'root'
})
export class CookieService {
    setCookie(name: string, value: string, days: number): void {
        const expires = new Date(Date.now() + days * 864e5).toUTCString();
        document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/`;
    }

    getCookie(name: string): string | null {
        const cookies = document.cookie.split('; ').reduce((acc, cookie) => {
            const [key, val] = cookie.split('=');
            acc[key] = decodeURIComponent(val);
            return acc;
        }, {} as Record<string, string>);
        return cookies[name] || null;
    }

    deleteCookie(name: string): void {
        this.setCookie(name, '', -1);
    }

    hasCookie(name: string): boolean {
        return this.getCookie(name) !== null;
    }

    getAllCookies(): Record<string, string> {
        return document.cookie.split('; ').reduce((acc, cookie) => {
            const [key, val] = cookie.split('=');
            acc[key] = decodeURIComponent(val);
            return acc;
        }, {} as Record<string, string>);
    }
}