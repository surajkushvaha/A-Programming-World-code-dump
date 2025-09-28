import { Injectable } from '@angular/core';
import {
  HttpClient,
  HttpErrorResponse,
  HttpHeaders,
} from '@angular/common/http';
import { catchError, throwError, TimeoutError } from 'rxjs';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  constructor(
    private http: HttpClient,
    private router: Router,
    private toastr: ToastrService
  ) {}

  get<T>(url: string) {
    return this.http.get<T>(url).pipe(catchError(this.handleError.bind(this)));
  }

  post<T>(url: string, body: any, contentType: string = 'application/json') {
    let headers = new HttpHeaders({ 'Content-Type': contentType });
    return this.http
      .post<T>(url, this.prepareBody(body, contentType), { headers })
      .pipe(catchError(this.handleError.bind(this)));
  }

  put<T>(url: string, body: any, contentType: string = 'application/json') {
    let headers = new HttpHeaders({ 'Content-Type': contentType });
    return this.http
      .put<T>(url, this.prepareBody(body, contentType), { headers })
      .pipe(catchError(this.handleError.bind(this)));
  }

  delete<T>(url: string, body?: any, contentType: string = 'application/json') {
    let headers = new HttpHeaders({ 'Content-Type': contentType });
    const options = {
      headers,
      body: this.prepareBody(body, contentType),
    };
    return this.http
      .delete<T>(url, options)
      .pipe(catchError(this.handleError.bind(this)));
  }

  private prepareBody(body: any, contentType: string) {
    if (contentType === 'application/x-www-form-urlencoded') {
      return this.toUrlEncoded(body);
    } else if (contentType === 'multipart/form-data') {
      return this.toFormData(body);
    } else {
      return body;
    }
  }

  private toUrlEncoded(body: any): string {
    return Object.keys(body)
      .map(
        (key) => `${encodeURIComponent(key)}=${encodeURIComponent(body[key])}`
      )
      .join('&');
  }

  private toFormData(body: any): FormData {
    const formData = new FormData();
    Object.keys(body).forEach((key) => {
      if (Array.isArray(body[key])) {
        body[key].forEach((item: any) => formData.append(key, item));
      } else {
        formData.append(key, body[key]);
      }
    });
    return formData;
  }

  private handleError(error: HttpErrorResponse | TimeoutError) {
    if (error instanceof TimeoutError) {
      this.toastr.error(
        'Request timed out. Please try again.',
        'Timeout Error'
      );
    } else if (error instanceof HttpErrorResponse) {
      switch (error.status) {
        case 401:
          if (error.error && error.error.message === 'Invalid credentials.') {
            this.toastr.error(
              'Please check your username and password.',
              'Invalid Credentials'
            );
          } else {
            this.toastr.error('Redirecting to login.', 'Unauthorized');
            this.router.navigate(['/login']);
          }
          break;
        case 500:
          this.toastr.error(
            'We are experiencing server issues. Please try again later.',
            'Server Error'
          );
          this.router.navigate(['/server-error']);
          break;
        case 404:
          this.toastr.error('Resource not found.', 'Not Found');
          break;
        case 400:
          this.toastr.warning(
            'Please check your input and try again.',
            'Bad Request'
          );
          break;
        default:
          this.toastr.error(
            'An unexpected error occurred. Please try again.',
            'Unknown Error'
          );
          break;
      }
    } else {
      this.toastr.error('An unexpected error occurred.', 'Error');
    }

    return throwError(() => error);
  }
}
