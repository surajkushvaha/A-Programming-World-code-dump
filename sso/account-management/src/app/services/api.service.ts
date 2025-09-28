import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { httpResource, HttpResourceRef } from '@angular/common/http';

export interface HttpResourceOptions<T> {
    parse?: (raw: unknown) => T;
    defaultValue?: T;
}


@Injectable()
export class APIService {
    constructor(private http: HttpClient) { }

    getUrl<T>(endpoint: string, params?: Record<string, string | number | boolean>): string {
        let url = endpoint;
        if (params) {
            const queryParams = new URLSearchParams();
            for (const key in params) {
                if (params.hasOwnProperty(key)) {
                    queryParams.append(key, String(params[key]));
                }
            }
            url += `?${queryParams.toString()}`;
        }
        return url;
    }

    getResource<T>(
        urlFn: () => string | undefined,
        options?: HttpResourceOptions<T>
    ): HttpResourceRef<T> {
        return httpResource<T>(
            () => urlFn(),
            {
                parse: options?.parse,
                defaultValue: options?.defaultValue as T,
            }
        );
    }

    post<T>(url: string, body: any, options?: any) {
        if (!options) {
            options = {};
        }
        if (!options.headers) {
            options.headers = this.getHeaders();
        }
        return this.http.post<T>(url, body, options);
    }

    put<T>(url: string, body: any) {
        return this.http.put<T>(url, body);
    }
    delete<T>(url: string) {
        return this.http.delete<T>(url);
    }

    private getHeaders() {
        const token = localStorage.getItem('token');
        return new HttpHeaders({
            Authorization: `Bearer ${token}`
        });
    }

}