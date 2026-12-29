import { Component, ChangeDetectionStrategy } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../auth.service';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent {
  // Regex pattern for username or email
  private usernameOrEmailPattern =
    '^(?!\\d+$)(?=[a-zA-Z0-9_]{3,30}$)[a-zA-Z][a-zA-Z0-9_]*$|^[\\w.-]+@[\\w.-]+\\.\\w{2,4}$';

  signInForm = new FormGroup({
    usernameOrEmail: new FormControl<string>('', [
      Validators.required,
      Validators.pattern(this.usernameOrEmailPattern),
    ]),
    password: new FormControl<string>('', [Validators.required]),
  });

  constructor(private authService: AuthService) {}

  signIn() {
    if (this.signInForm.valid) {
      this.authService.signIn(this.signInForm.value.usernameOrEmail as string,this.signInForm.value.password as string);
    } else {
      console.log('Form is invalid');
    }
  }
}
