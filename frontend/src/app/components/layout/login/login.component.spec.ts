import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import Swal, { SweetAlertResult } from 'sweetalert2';
import { LoginComponent } from './login.component';
import { LoginService } from '../../../auth/services/login.service';

describe('LoginComponent', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let loginServiceSpy: jasmine.SpyObj<LoginService>;
  let routerSpy: jasmine.SpyObj<Router>;

  const el = (selector: string) => fixture.nativeElement.querySelector(selector) as HTMLElement;
  const input = (id: string) => el(`#${id}`) as HTMLInputElement;

  async function settle() {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  async function type(id: string, value: string) {
    input(id).value = value;
    input(id).dispatchEvent(new Event('input'));
    await settle();
  }

  async function submit() {
    el('form').dispatchEvent(new Event('submit'));
    await settle();
  }

  beforeEach(async () => {
    loginServiceSpy = jasmine.createSpyObj('LoginService', ['login', 'addToken', 'removeToken']);
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    TestBed.configureTestingModule({
      providers: [
        { provide: LoginService, useValue: loginServiceSpy },
        { provide: Router, useValue: routerSpy },
      ],
    });

    spyOn(Swal, 'fire').and.returnValue(Promise.resolve({} as SweetAlertResult));
    spyOn(console, 'error'); // the component logs failed attempts

    fixture = TestBed.createComponent(LoginComponent);
    await settle();
  });

  it('discards any stale session when the page opens', () => {
    expect(loginServiceSpy.removeToken).toHaveBeenCalled();
  });

  it('is a single labelled form with the right autocomplete hints', () => {
    expect(el('main h1')?.textContent).toContain('Sign In');
    expect(input('user').getAttribute('autocomplete')).toBe('username');
    expect(input('password').getAttribute('autocomplete')).toBe('current-password');
    expect(el('button[type=submit]')).not.toBeNull();
  });

  it('does not call the API when the fields are empty and explains what is missing', async () => {
    await submit();

    expect(loginServiceSpy.login).not.toHaveBeenCalled();
    expect(el('#user-error')?.textContent).toContain('Username is required.');
    expect(el('#password-error')?.textContent).toContain('Password is required.');
  });

  it('stores the token and goes to the admin area after a successful login', async () => {
    loginServiceSpy.login.and.returnValue(of('jwt-token'));
    await type('user', 'jane');
    await type('password', 'secret1');

    await submit();

    expect(loginServiceSpy.login).toHaveBeenCalledWith({ username: 'jane', password: 'secret1' });
    expect(loginServiceSpy.addToken).toHaveBeenCalledWith('jwt-token');
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/admin/cars']);
  });

  it('reports invalid credentials without storing anything', async () => {
    loginServiceSpy.login.and.returnValue(throwError(() => ({ status: 401 })));
    await type('user', 'jane');
    await type('password', 'wrong');

    await submit();

    expect(Swal.fire).toHaveBeenCalledWith('Login Error', 'Invalid username or password.', 'error');
    expect(loginServiceSpy.addToken).not.toHaveBeenCalled();
    expect(routerSpy.navigate).not.toHaveBeenCalled();
  });

  it('tells the user when the server cannot be reached', async () => {
    loginServiceSpy.login.and.returnValue(throwError(() => ({ status: 0 })));
    await type('user', 'jane');
    await type('password', 'secret1');

    await submit();

    expect(Swal.fire).toHaveBeenCalledWith(
      'Login Error',
      'Unable to connect to the server.',
      'error',
    );
  });

  it('prefers the message sent by the API when there is one', async () => {
    loginServiceSpy.login.and.returnValue(
      throwError(() => ({ status: 500, error: { message: 'Service unavailable' } })),
    );
    await type('user', 'jane');
    await type('password', 'secret1');

    await submit();

    expect(Swal.fire).toHaveBeenCalledWith('Login Error', 'Service unavailable', 'error');
  });
});
