import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { ApiService } from '../shared/api.service';
import { API } from '../api.constant';
import { ToastrService } from 'ngx-toastr';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  public isAuth = new BehaviorSubject<boolean>(false);

  constructor(
    private router: Router,
    private _apiService: ApiService,
    private toastr: ToastrService
  ) {
    this.autoSignIn();
  }

  autoSignIn() {
    if (this.getCookie('s_id')) {
      this.isAuth.next(true);
      this.router.navigate(['/dashboard']);
    }
  }

  signIn(emailOrUsername: string, password: string) {
    this._apiService
      .post(API.SIGNIN, {
        emailOrUsername: emailOrUsername,
        password: password,
      })
      .subscribe({
        next: (res: any) => {
          this.setCookie('s_id', res.sessionId, res.timeOutMinutes);
          this.isAuth.next(true);
          this.router.navigate(['/dashboard']);
          this.toastr.success('Login successful', 'Success');
        },
        error: (err) => {
          console.log('Error:', err);
        },
      });
  }

  isLoggedIn() {
    return this.isAuth.getValue() || !this.isCookieExpired('s_id'); // return current value of isAuth observable
  }

  signOut() {
    this._apiService.get(API.SIGNOUT).subscribe({
      next: (res) => {
        this.deleteCookie('s_id');
        this.isAuth.next(false);
        this.router.navigate(['/login']);
        this.toastr.success('Logout successful', 'Success');
      },
      error: (err) => {
        console.log('Error:', err);
      },
    });
  }

  setCookie(name: string, value: string, minutes: number) {
    let expires = '';
    if (minutes) {
      const date = new Date();
      date.setTime(date.getTime() + minutes * 60 * 1000);
      expires = '; expires=' + date.toUTCString();
    }
    document.cookie = name + '=' + (value || '') + expires + '; path=/';
  }
  getCookie(name: string) {
    const nameEQ = name + '=';
    const ca = document.cookie.split(';');
    for (let i = 0; i < ca.length; i++) {
      let c = ca[i];
      while (c.charAt(0) === ' ') c = c.substring(1, c.length);
      if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
    }
    return null;
  }
  deleteCookie(name: string) {
    document.cookie = name + '=; Max-Age=-99999999;';
  }
  isCookieExpired(name: string) {
    return this.getCookie(name) === null;
  }
}
