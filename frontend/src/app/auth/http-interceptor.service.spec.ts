import { TestBed } from '@angular/core/testing';
import {
  HttpClient,
  HttpErrorResponse,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import Swal, { SweetAlertResult } from 'sweetalert2';
import { myhttpInterceptor } from './http-interceptor.service';
import { environment } from '../../environments/environment';

describe('myhttpInterceptor', () => {
  let http: HttpClient;
  let controller: HttpTestingController;
  let routerSpy: jasmine.SpyObj<Router>;

  const apiUrl = `${environment.SERVER}/api/cars`;
  const loginUrl = `${environment.SERVER}/api/login`;

  beforeEach(() => {
    localStorage.clear();
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([myhttpInterceptor])),
        provideHttpClientTesting(),
        { provide: Router, useValue: routerSpy },
      ],
    });

    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
    spyOn(Swal, 'fire').and.returnValue(Promise.resolve({} as SweetAlertResult));
  });

  afterEach(() => {
    controller.verify();
    localStorage.clear();
  });

  function failWith(
    url: string,
    status: number,
    body: string | object | null = null,
  ): HttpErrorResponse {
    let captured!: HttpErrorResponse;
    http.get(url).subscribe({ error: (err) => (captured = err) });
    controller.expectOne(url).flush(body, { status, statusText: 'error' });
    return captured;
  }

  describe('token header', () => {
    it('sends the stored token to the API', () => {
      localStorage.setItem('token', 'abc');

      http.get(apiUrl).subscribe();

      const req = controller.expectOne(apiUrl);
      expect(req.request.headers.get('Authorization')).toBe('Bearer abc');
      req.flush([]);
    });

    it('does not send the token to the login request', () => {
      localStorage.setItem('token', 'abc');

      http.post(loginUrl, {}).subscribe();

      const req = controller.expectOne(loginUrl);
      expect(req.request.headers.has('Authorization')).toBeFalse();
      req.flush('');
    });

    it('does not send the token to other origins', () => {
      localStorage.setItem('token', 'abc');
      const otherUrl = 'https://other.example/data';

      http.get(otherUrl).subscribe();

      const req = controller.expectOne(otherUrl);
      expect(req.request.headers.has('Authorization')).toBeFalse();
      req.flush({});
    });
  });

  describe('session errors', () => {
    it('clears the token and sends the user to /login on a 401', async () => {
      localStorage.setItem('token', 'abc');

      failWith(apiUrl, 401);

      expect(localStorage.getItem('token')).toBeNull();
      expect(Swal.fire).toHaveBeenCalledWith('Unauthorized', 'Please login again', 'warning');
      await Promise.resolve();
      expect(routerSpy.navigate).toHaveBeenCalledWith(['/login']);
    });

    it('warns about missing permission on a 403 without logging out', () => {
      localStorage.setItem('token', 'abc');

      failWith(apiUrl, 403);

      expect(Swal.fire).toHaveBeenCalledWith('Forbidden', 'You do not have permission', 'warning');
      expect(localStorage.getItem('token')).toBe('abc');
    });

    it('stays silent on a 401 from the login request (wrong password)', () => {
      const err = failWith(loginUrl, 401, { message: 'Invalid username or password!' });

      expect(Swal.fire).not.toHaveBeenCalled();
      expect(routerSpy.navigate).not.toHaveBeenCalled();
      expect(err.error.message).toBe('Invalid username or password!');
    });
  });

  describe('server and network errors', () => {
    it('explains a network failure (status 0) in error.message', () => {
      const err = failWith(apiUrl, 0);

      expect(err.error.message).toContain('could not be reached or is still starting up');
    });

    it('explains gateway errors that appear while the backend wakes up', () => {
      for (const status of [502, 503, 504]) {
        expect(failWith(apiUrl, status, '<html>Bad gateway</html>').error.message).toContain(
          'still starting up',
        );
      }
    });

    it('gives a generic message for a 500 without a message', () => {
      const err = failWith(apiUrl, 500, '');

      expect(err.status).toBe(500);
      expect(err.error.message).toBe('Unexpected server error. Please try again later.');
    });

    it('keeps the message the API sent for a 500', () => {
      const err = failWith(apiUrl, 500, { message: 'Unexpected server error!' });

      expect(err.error.message).toBe('Unexpected server error!');
    });

    it('leaves client errors such as 400 untouched', () => {
      const err = failWith(apiUrl, 400, { message: 'Car name is required!' });

      expect(err.error.message).toBe('Car name is required!');
      expect(Swal.fire).not.toHaveBeenCalled();
    });
  });
});
