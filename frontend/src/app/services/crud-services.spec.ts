import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Observable } from 'rxjs';
import { BrandService } from './brand.service';
import { AccessoryService } from './accessory.service';
import { OwnerService } from './owner.service';
import { UserService } from '../auth/services/user.service';
import { Brand } from '../models/brand';
import { Accessory } from '../models/accessory';
import { Owner } from '../models/owner';
import { User } from '../auth/user';
import { environment } from '../../environments/environment';

/** The same five calls, whatever the resource, so one set of tests covers every simple service. */
interface CrudApi {
  getAll(): Observable<unknown>;
  getPage(page: number, size: number): Observable<unknown>;
  getById(id: number): Observable<unknown>;
  create(body: object): Observable<unknown>;
  update(id: number, body: object): Observable<unknown>;
  remove(id: number): Observable<unknown>;
}

function describeCrudService(label: string, path: string, create: () => CrudApi): void {
  describe(`${label} (${path})`, () => {
    let api: CrudApi;
    let controller: HttpTestingController;

    const url = `${environment.SERVER}${path}`;

    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [provideHttpClient(), provideHttpClientTesting()],
      });
      api = create();
      controller = TestBed.inject(HttpTestingController);
    });

    afterEach(() => controller.verify());

    it('lists all records with GET', () => {
      api.getAll().subscribe();

      const req = controller.expectOne(url);
      expect(req.request.method).toBe('GET');
      req.flush([]);
    });

    it('asks for one page of records with the page and size parameters', () => {
      api.getPage(2, 10).subscribe();

      const req = controller.expectOne(
        (r) => r.url === url && r.params.get('page') === '2' && r.params.get('size') === '10',
      );
      expect(req.request.method).toBe('GET');
      req.flush({ content: [], page: { size: 10, number: 2, totalElements: 0, totalPages: 0 } });
    });

    it('loads one record by id with GET', () => {
      api.getById(3).subscribe();

      const req = controller.expectOne(`${url}/3`);
      expect(req.request.method).toBe('GET');
      req.flush({});
    });

    it('creates a record with POST and the given body', () => {
      const body = { name: 'sample' };

      api.create(body).subscribe();

      const req = controller.expectOne(url);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(body);
      req.flush({});
    });

    it('updates a record with PUT on its id', () => {
      const body = { name: 'changed' };

      api.update(3, body).subscribe();

      const req = controller.expectOne(`${url}/3`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(body);
      req.flush({});
    });

    it('deletes a record with DELETE on its id', () => {
      api.remove(3).subscribe();

      const req = controller.expectOne(`${url}/3`);
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
    });
  });
}

describeCrudService('BrandService', '/api/brands', () => {
  const s = TestBed.inject(BrandService);
  return {
    getAll: () => s.getAllBrands(),
    getPage: (page, size) => s.getBrandsPage(page, size),
    getById: (id) => s.getBrandById(id),
    create: (body) => s.postBrand(body as Brand),
    update: (id, body) => s.updateBrand(id, body as Brand),
    remove: (id) => s.deleteBrand(id),
  };
});

describeCrudService('AccessoryService', '/api/accessories', () => {
  const s = TestBed.inject(AccessoryService);
  return {
    getAll: () => s.getAllAccessories(),
    getPage: (page, size) => s.getAccessoriesPage(page, size),
    getById: (id) => s.getAccessoryById(id),
    create: (body) => s.postAccessory(body as Accessory),
    update: (id, body) => s.updateAccessory(id, body as Accessory),
    remove: (id) => s.deleteAccessory(id),
  };
});

describeCrudService('OwnerService', '/api/owners', () => {
  const s = TestBed.inject(OwnerService);
  return {
    getAll: () => s.getAllOwners(),
    getPage: (page, size) => s.getOwnersPage(page, size),
    getById: (id) => s.getOwnerById(id),
    create: (body) => s.postOwner(body as Owner),
    update: (id, body) => s.updateOwner(id, body as Owner),
    remove: (id) => s.deleteOwner(id),
  };
});

describeCrudService('UserService', '/api/users', () => {
  const s = TestBed.inject(UserService);
  return {
    getAll: () => s.getAllUsers(),
    getPage: (page, size) => s.getUsersPage(page, size),
    getById: (id) => s.getUserById(id),
    create: (body) => s.postUser(body as User),
    update: (id, body) => s.updateUser(id, body as User),
    remove: (id) => s.deleteUser(id),
  };
});

describe('OwnerService extras', () => {
  it('asks the API for the owners that do not have a car yet', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const service = TestBed.inject(OwnerService);
    const controller = TestBed.inject(HttpTestingController);

    service.getAvailableOwners().subscribe();

    const req = controller.expectOne(`${environment.SERVER}/api/owners/available`);
    expect(req.request.method).toBe('GET');
    req.flush([]);
    controller.verify();
  });
});
