import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { LoginService } from './login.service';

/** Builds an unsigned JWT; the client only decodes the payload, it never verifies the signature. */
function fakeToken(payload: object): string {
  const encode = (value: object) =>
    btoa(JSON.stringify(value)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.signature`;
}

const nowInSeconds = () => Math.floor(Date.now() / 1000);

describe('LoginService', () => {
  let service: LoginService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(LoginService);
  });

  afterEach(() => localStorage.clear());

  describe('isLoggedIn', () => {
    it('is false when there is no token', () => {
      expect(service.isLoggedIn()).toBeFalse();
    });

    it('is true for a token that has not expired', () => {
      service.addToken(fakeToken({ username: 'jane', exp: nowInSeconds() + 3600 }));

      expect(service.isLoggedIn()).toBeTrue();
    });

    it('is false for an expired token', () => {
      service.addToken(fakeToken({ username: 'jane', exp: nowInSeconds() - 10 }));

      expect(service.isLoggedIn()).toBeFalse();
    });

    it('is false for a token without an expiration', () => {
      service.addToken(fakeToken({ username: 'jane' }));

      expect(service.isLoggedIn()).toBeFalse();
    });

    it('is false (and does not throw) for a malformed token', () => {
      service.addToken('not-a-jwt');

      expect(() => service.isLoggedIn()).not.toThrow();
      expect(service.isLoggedIn()).toBeFalse();
    });
  });

  describe('current user and roles', () => {
    it('reads the user data and role from the token', () => {
      service.addToken(
        fakeToken({ id: 7, username: 'jane', role: 'ROLE_ADMIN', exp: nowInSeconds() + 3600 }),
      );

      const user = service.getCurrentUser();
      expect(user?.id).toBe(7);
      expect(user?.username).toBe('jane');
      expect(service.hasRole('ROLE_ADMIN')).toBeTrue();
      expect(service.hasRole('ROLE_STANDARD_USER')).toBeFalse();
    });

    it('returns no user and no roles for a malformed token', () => {
      service.addToken('garbage');

      expect(service.getCurrentUser()).toBeNull();
      expect(service.hasRole('ROLE_ADMIN')).toBeFalse();
    });
  });

  it('removes the token on logout', () => {
    service.addToken(fakeToken({ exp: nowInSeconds() + 3600 }));

    service.logout();

    expect(service.getToken()).toBeNull();
  });
});
