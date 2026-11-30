import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import Swal, { SweetAlertOptions, SweetAlertResult } from 'sweetalert2';
import { Menu } from './menu';
import { LoginService } from '../../../auth/services/login.service';
import { User } from '../../../auth/user';
import { demoAccount } from '../../../shared/demo-account';

describe('Menu', () => {
  let fixture: ComponentFixture<Menu>;
  let loginServiceSpy: jasmine.SpyObj<LoginService>;

  const links = () =>
    Array.from(fixture.nativeElement.querySelectorAll('nav a.nav-link')).map((a) =>
      (a as HTMLElement).textContent?.trim(),
    );

  function create(role: string, username = 'jane') {
    loginServiceSpy.getCurrentUser.and.returnValue({ username, role } as User);
    loginServiceSpy.hasRole.and.callFake((r: string) => r === role);

    fixture = TestBed.createComponent(Menu);
    fixture.detectChanges();
  }

  beforeEach(() => {
    loginServiceSpy = jasmine.createSpyObj('LoginService', [
      'getCurrentUser',
      'hasRole',
      'updatePassword',
      'removeToken',
      'logout',
    ]);

    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: LoginService, useValue: loginServiceSpy }],
    });
  });

  it('greets the logged user by name', () => {
    create('ROLE_STANDARD_USER');

    expect(fixture.nativeElement.textContent).toContain('Welcome, jane');
  });

  it('shows the Users link only to administrators', () => {
    create('ROLE_STANDARD_USER');
    expect(links()).toEqual(['Cars', 'Brands', 'Owners', 'Accessories']);

    fixture.destroy();
    create('ROLE_ADMIN');
    expect(links()).toEqual(['Cars', 'Brands', 'Owners', 'Accessories', 'Users']);
  });

  it('offers Change Password to regular users but not to the shared demo account', () => {
    const changeButton = () =>
      Array.from(fixture.nativeElement.querySelectorAll('button')).some((b) =>
        (b as HTMLElement).textContent?.includes('Change Password'),
      );

    create('ROLE_STANDARD_USER');
    expect(changeButton()).toBeTrue();

    fixture.destroy();
    create('ROLE_STANDARD_USER', demoAccount!.username);
    expect(changeButton()).toBeFalse();
  });

  it('is a labelled navigation landmark', () => {
    create('ROLE_ADMIN');

    expect(fixture.nativeElement.querySelector('nav')?.getAttribute('aria-label')).toBe(
      'Main navigation',
    );
  });

  it('uses real buttons (reachable with the keyboard) for Change Password and Logout', () => {
    create('ROLE_ADMIN');

    const labels = Array.from(fixture.nativeElement.querySelectorAll('nav button'))
      .map((b) => (b as HTMLElement).textContent?.trim())
      .filter((text) => text);
    expect(labels).toEqual(['Change Password', 'Logout']);
  });

  it('keeps the mobile menu toggle in sync with the menu state', () => {
    create('ROLE_ADMIN');
    const toggle = fixture.nativeElement.querySelector('.navbar-toggler') as HTMLElement;

    expect(toggle.getAttribute('aria-controls')).toBe('navbarSupportedContent');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  describe('changePassword', () => {
    beforeEach(() => create('ROLE_STANDARD_USER'));

    it('does nothing when the dialog is cancelled', async () => {
      spyOn(Swal, 'fire').and.returnValue(
        Promise.resolve({ value: undefined } as SweetAlertResult),
      );

      await fixture.componentInstance.changePassword();

      expect(loginServiceSpy.updatePassword).not.toHaveBeenCalled();
    });

    it('sends the current and the new password to the API', async () => {
      spyOn(Swal, 'fire').and.returnValues(
        Promise.resolve({
          value: { currentPassword: 'old-pass', newPassword: 'new-pass' },
        } as SweetAlertResult),
        Promise.resolve({} as SweetAlertResult),
      );
      // Success ends with a full page redirect, so only the request itself is checked here
      loginServiceSpy.updatePassword.and.returnValue(throwError(() => ({ error: {} })));

      await fixture.componentInstance.changePassword();

      expect(loginServiceSpy.updatePassword).toHaveBeenCalledWith('old-pass', 'new-pass');
    });

    it('shows the server message when the change is refused', async () => {
      const fire = spyOn(Swal, 'fire').and.returnValues(
        Promise.resolve({
          value: { currentPassword: 'wrong', newPassword: 'new-pass' },
        } as SweetAlertResult),
        Promise.resolve({} as SweetAlertResult),
      );
      loginServiceSpy.updatePassword.and.returnValue(
        throwError(() => ({ error: { message: 'Current password is incorrect.' } })),
      );

      await fixture.componentInstance.changePassword();

      expect(fire).toHaveBeenCalledWith('Error', 'Current password is incorrect.', 'error');
    });

    it('asks for the three passwords in the dialog', async () => {
      const fire = spyOn(Swal, 'fire').and.returnValue(
        Promise.resolve({ value: undefined } as SweetAlertResult),
      );
      loginServiceSpy.updatePassword.and.returnValue(of(undefined));

      await fixture.componentInstance.changePassword();

      const options = fire.calls.mostRecent().args[0] as SweetAlertOptions;
      expect(String(options.html)).toContain('current-password');
      expect(String(options.html)).toContain('new-password');
      expect(String(options.html)).toContain('confirm-password');
    });
  });
});
