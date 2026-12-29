import { Component, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { take, finalize, catchError, of } from 'rxjs';
import { HttpStatusCode } from '@angular/common/http';

import { APIService } from '../../services/api.service';
import { API_CONSTANTS } from '../../constants/api.constants';
import { environment } from '../../../environments/environment';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'app-login',
    imports: [CommonModule, ReactiveFormsModule],
    providers: [APIService],
    templateUrl: './login.html',
    styleUrl: './login.css'
})
export class Login {
    private fb = inject(FormBuilder);

    /** UI State */
    readonly isLoading = signal(false);
    readonly emailPhaseDone = signal(false);
    readonly passwordPhaseDone = signal(false);
    readonly error = signal<string>('');

    /** Reactive form */
    readonly form = this.fb.group({
        email: ['', [Validators.required, Validators.email,
        Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/)]],
        password: ['', Validators.required]
    });

    /** Convenience getters for template */
    email = this.form.controls.email;
    password = this.form.controls.password;

    constructor(
        private api: APIService,
        private router: Router
    ) { }

    submit(): void {
        this.error.set('');

        if (!this.emailPhaseDone()) {
            /** ──► STEP 1  Validate email */
            if (this.email.invalid) {
                this.error.set('Please enter a valid email address.');
                return;
            }

            this.doEmailCheck();
            return;
        }

        /** ──► STEP 2  Login */
        if (this.password.invalid) {
            this.error.set('Password is required.');
            return;
        }

        this.doLogin();
    }

    private doEmailCheck(): void {
        this.isLoading.set(true);

        this.api.post(
            `${environment.AUTH_SERVICE_URL}${API_CONSTANTS.API_VALIDATE_LOGIN_EMAIL}`,
            { email: this.email.value }
        ).pipe(
            take(1),
            finalize(() => this.isLoading.set(false)),
            catchError(err => {
                this.error.set(this.mapError(err.status));
                return of(null);
            })
        ).subscribe(response => {
            console.log(response)
            // if (!response?.success) {
            //     this.error.set(response?.message ?? 'An error occurred. Please try again.');
            //     return;
            // }

            /** Success – unlock password field */
            this.emailPhaseDone.set(true);
            this.password.enable();      // reactive-forms way
        });
    }

    private doLogin(): void {
        this.isLoading.set(true);

        this.api.post(
            `${environment.AUTH_SERVICE_URL}${API_CONSTANTS.API_LOGIN}`,
            { email: this.email.value, password: this.password.value }
        ).pipe(
            take(1),
            finalize(() => this.isLoading.set(false)),
            catchError(err => {
                this.error.set(this.mapError(err.status));
                return of(null);
            })
        ).subscribe(response => {
            // if (!response?.success) {
            //     this.error.set(response?.errorMsg ?? 'An error occurred. Please try again.');
            //     return;
            // }
            console.log(response);
            // TODO: handle success (store token, navigate, etc.)
        });
    }

    private mapError(status: number): string {
        switch (status) {
            case HttpStatusCode.BadRequest: return 'Invalid user credentials.';
            case HttpStatusCode.NotFound: return 'Email not found.';
            case HttpStatusCode.InternalServerError:
                return 'Server error. Please try again later.';
            case 0:
                return navigator.onLine
                    ? 'There is a problem with the server. Please try again later.'
                    : 'You are offline. Please check your internet connection.';
            default:
                return 'An error occurred. Please try again.';
        }
    }

    /* Optional helper for the “Forgot password / Create account” link */
    navigate(): void {
        const route = this.emailPhaseDone() ? '/forgot-password' : '/signup';
        this.router.navigate([route]);
        this.error.set('');
    }
}
