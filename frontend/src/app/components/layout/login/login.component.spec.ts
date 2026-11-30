import { signal } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Subject, of, throwError } from 'rxjs';
import Swal, { SweetAlertResult } from 'sweetalert2';
import { LoginComponent } from './login.component';
import { LoginService } from '../../../auth/services/login.service';
import { demoAccount } from '../../../shared/demo-account';
import { ServerState, ServerStatusService } from '../../../auth/services/server-status.service';

describe('LoginComponent', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let loginServiceSpy: jasmine.SpyObj<LoginService>;
  let routerSpy: jasmine.SpyObj<Router>;
  let serverState: ReturnType<typeof signal<ServerState>>;
  let serverStatusSpy: { state: typeof serverState; start: jasmine.Spy; retry: jasmine.Spy };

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
    serverState = signal<ServerState>('checking');
    serverStatusSpy = {
      state: serverState,
      start: jasmine.createSpy('start'),
      retry: jasmine.createSpy('retry'),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: LoginService, useValue: loginServiceSpy },
        { provide: Router, useValue: routerSpy },
        { provide: ServerStatusService, useValue: serverStatusSpy },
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

  describe('server wake-up', () => {
    const status = () => el('.server-status').textContent as string;

    it('starts the background check as soon as the page opens', () => {
      expect(serverStatusSpy.start).toHaveBeenCalledTimes(1);
    });

    it('explains that the server is waking up while it is being checked', () => {
      expect(status()).toContain('Waking up the server');
    });

    it('says when the server is ready', async () => {
      serverState.set('ready');
      await settle();

      expect(status()).toContain('Server ready');
    });

    it('offers to try again when the server never answered', async () => {
      serverState.set('unreachable');
      await settle();

      expect(status()).toContain('not responding');
      (el('.server-status button') as HTMLButtonElement).click();
      expect(serverStatusSpy.retry).toHaveBeenCalled();
    });
  });

  describe('demo account', () => {
    const demoButton = () =>
      Array.from(fixture.nativeElement.querySelectorAll('button')).find((b) =>
        (b as HTMLElement).textContent?.includes('Use demo account'),
      ) as HTMLButtonElement;

    it('fills in the public demo credentials without logging in', async () => {
      demoButton().click();
      await settle();

      expect(input('user').value).toBe(demoAccount!.username);
      expect(input('password').value).toBe(demoAccount!.password);
      expect(loginServiceSpy.login).not.toHaveBeenCalled();
    });

    it('lets the person sign in with the filled-in credentials', async () => {
      loginServiceSpy.login.and.returnValue(of('jwt-token'));
      demoButton().click();
      await settle();

      await submit();

      expect(loginServiceSpy.login).toHaveBeenCalledWith({
        username: demoAccount!.username,
        password: demoAccount!.password,
      });
    });
  });

  describe('slow login', () => {
    const slowMessage = () => el('.slow-login').textContent as string;
    const button = () => el('button[type=submit]') as HTMLButtonElement;

    async function startLogin() {
      await type('user', 'jane');
      await type('password', 'secret1');
      await submit();
    }

    it('disables the button while signing in and ignores a second submit', fakeAsync(() => {
      const response$ = new Subject<string>();
      loginServiceSpy.login.and.returnValue(response$);
      fixture.componentInstance.loginAttempt = { username: 'jane', password: 'secret1' };

      fixture.componentInstance.logon({ invalid: false } as never);
      fixture.componentInstance.logon({ invalid: false } as never);
      fixture.detectChanges();

      expect(loginServiceSpy.login).toHaveBeenCalledTimes(1);
      expect(button().disabled).toBeTrue();
      expect(button().textContent).toContain('Signing in...');

      response$.error({ status: 401 });
      fixture.detectChanges();
      expect(button().disabled).toBeFalse();
    }));

    it('tells the person the server is still waking up when the answer is slow', fakeAsync(() => {
      loginServiceSpy.login.and.returnValue(new Subject<string>());
      fixture.componentInstance.loginAttempt = { username: 'jane', password: 'secret1' };
      fixture.componentInstance.logon({ invalid: false } as never);

      tick(4999);
      fixture.detectChanges();
      expect(slowMessage()).not.toContain('Still waking up');

      tick(1);
      fixture.detectChanges();
      expect(slowMessage()).toContain('Still waking up');

      tick(0);
      fixture.componentInstance.ngOnDestroy();
    }));

    it('never shows the slow message when the answer is quick', async () => {
      loginServiceSpy.login.and.returnValue(of('jwt-token'));

      await startLogin();

      expect(slowMessage()).not.toContain('Still waking up');
      expect(fixture.componentInstance.slowLogin()).toBeFalse();
    });
  });
});
