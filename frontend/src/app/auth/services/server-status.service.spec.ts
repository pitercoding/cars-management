import { TestBed, fakeAsync, tick, discardPeriodicTasks } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ServerStatusService } from './server-status.service';
import { environment } from '../../../environments/environment';

describe('ServerStatusService', () => {
  let service: ServerStatusService;
  let controller: HttpTestingController;

  const url = `${environment.SERVER}/health`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ServerStatusService);
    controller = TestBed.inject(HttpTestingController);
  });

  afterEach(() => controller.verify());

  it('starts as checking and pings /health once', () => {
    expect(service.state()).toBe('checking');

    service.start();
    service.start(); // a second call must not send a second ping

    const req = controller.expectOne(url);
    expect(req.request.method).toBe('GET');
    req.flush('ok');
  });

  it('becomes ready when the server answers', () => {
    service.start();

    controller.expectOne(url).flush('ok');

    expect(service.state()).toBe('ready');
  });

  it('keeps trying while the server is still starting up', fakeAsync(() => {
    service.start();

    controller.expectOne(url).flush('', { status: 503, statusText: 'Service Unavailable' });
    expect(service.state()).toBe('checking');

    tick(3000);
    controller.expectOne(url).flush('ok');

    expect(service.state()).toBe('ready');
  }));

  it('gives up after repeated failures and can be started again', fakeAsync(() => {
    service.start();

    // the first attempt plus 20 retries
    for (let attempt = 0; attempt < 21; attempt++) {
      controller.expectOne(url).flush('', { status: 502, statusText: 'Bad Gateway' });
      tick(3000);
    }
    expect(service.state()).toBe('unreachable');

    service.retry();
    expect(service.state()).toBe('checking');
    controller.expectOne(url).flush('ok');
    expect(service.state()).toBe('ready');
    discardPeriodicTasks();
  }));
});
