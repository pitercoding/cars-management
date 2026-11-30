import {
  Component,
  inject,
  signal,
  ChangeDetectionStrategy,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { MdbFormsModule } from 'mdb-angular-ui-kit/forms';
import { LoginService } from '../../../auth/services/login.service';
import { demoAccount } from '../../../shared/demo-account';
import { ServerStatusService } from '../../../auth/services/server-status.service';
import { Login } from '../../../auth/login';
import { FieldError } from '../../../shared/forms/field-error';
import { focusFirstInvalid } from '../../../shared/forms/focus-first-invalid';
import { ValidationDirective } from '../../../shared/forms/validation.directive';
import Swal from 'sweetalert2';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';

/** After this long without an answer the person is told the server is probably waking up. */
const SLOW_LOGIN_MS = 5000;

@Component({
  selector: 'app-login',
  imports: [MdbFormsModule, FormsModule, FieldError, ValidationDirective],
  templateUrl: './login.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './login.component.scss',
})
export class LoginComponent implements OnInit, OnDestroy {
  loginAttempt: Login = { username: '', password: '' };

  router = inject(Router);
  loginService = inject(LoginService);
  serverStatus = inject(ServerStatusService);

  /** Shortcut for people who only want to try the app; null hides the button. */
  demo = demoAccount;

  signingIn = signal(false);
  slowLogin = signal(false);
  private slowTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    this.loginService.removeToken();
  }

  ngOnInit(): void {
    // Wake the backend up while the person types the credentials
    this.serverStatus.start();
  }

  ngOnDestroy(): void {
    clearTimeout(this.slowTimer);
  }

  /** Fills in the public demo credentials; the person still presses Log in. */
  useDemoAccount(): void {
    if (!this.demo) return;
    this.loginAttempt = { username: this.demo.username, password: this.demo.password };
  }

  logon(form: NgForm) {
    if (this.signingIn()) return;
    if (form.invalid) {
      focusFirstInvalid();
      return;
    }

    this.signingIn.set(true);
    this.slowTimer = setTimeout(() => this.slowLogin.set(true), SLOW_LOGIN_MS);

    this.loginService
      .login(this.loginAttempt)
      .pipe(
        finalize(() => {
          clearTimeout(this.slowTimer);
          this.signingIn.set(false);
          this.slowLogin.set(false);
        }),
      )
      .subscribe({
        next: (token) => {
          if (token) {
            this.loginService.addToken(token);
            Swal.fire('Success', 'Logged in successfully!', 'success');
            this.router.navigate(['/admin/cars']);
          }
        },
        error: (err: HttpErrorResponse) => {
          const msg =
            err.error?.message ||
            (err.status === 401
              ? 'Invalid username or password.'
              : err.status === 403
                ? 'Access denied.'
                : err.status === 0
                  ? 'Unable to connect to the server.'
                  : 'An unexpected error occurred.');
          Swal.fire('Login Error', msg, 'error');
          console.error('[LOGIN] Authentication error:', err);
        },
      });
  }
}
