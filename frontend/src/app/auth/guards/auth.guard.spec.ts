import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import Swal, { SweetAlertResult } from 'sweetalert2';
import { authGuard } from './auth.guard';
import { LoginService } from '../services/login.service';

describe('authGuard', () => {
  let loginServiceSpy: jasmine.SpyObj<LoginService>;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(() => {
    loginServiceSpy = jasmine.createSpyObj('LoginService', [
      'isLoggedIn',
      'getToken',
      'removeToken',
    ]);
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    TestBed.configureTestingModule({
      providers: [
        { provide: LoginService, useValue: loginServiceSpy },
        { provide: Router, useValue: routerSpy },
      ],
    });

    spyOn(Swal, 'fire').and.returnValue(Promise.resolve({} as SweetAlertResult));
  });

  function runGuard() {
    return TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
  }

  it('allows navigation when the user has a valid session', () => {
    loginServiceSpy.isLoggedIn.and.returnValue(true);

    expect(runGuard()).toBeTrue();
    expect(Swal.fire).not.toHaveBeenCalled();
    expect(loginServiceSpy.removeToken).not.toHaveBeenCalled();
  });

  it('warns about an expired session, clears the token and redirects to /login', async () => {
    loginServiceSpy.isLoggedIn.and.returnValue(false);
    loginServiceSpy.getToken.and.returnValue('an-expired-token');

    expect(runGuard()).toBeFalse();
    expect(loginServiceSpy.removeToken).toHaveBeenCalled();
    expect(Swal.fire).toHaveBeenCalledWith('Session expired', 'Please login again', 'warning');

    await Promise.resolve();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('redirects to /login without any alert when the user never logged in', () => {
    loginServiceSpy.isLoggedIn.and.returnValue(false);
    loginServiceSpy.getToken.and.returnValue(null);

    expect(runGuard()).toBeFalse();
    expect(Swal.fire).not.toHaveBeenCalled();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/login']);
  });
});
