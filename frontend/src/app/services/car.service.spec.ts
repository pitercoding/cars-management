import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CarService } from './car.service';
import { Car } from '../models/car';
import { environment } from '../../environments/environment';

describe('CarService', () => {
  let service: CarService;
  let controller: HttpTestingController;

  const url = `${environment.SERVER}/api/cars`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CarService);
    controller = TestBed.inject(HttpTestingController);
  });

  afterEach(() => controller.verify());

  it('asks the backend for one page of cars', () => {
    service.getCarsPage(2, 10).subscribe();

    const req = controller.expectOne((r) => r.url === url);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('page')).toBe('2');
    expect(req.request.params.get('size')).toBe('10');
    req.flush({ content: [], page: { size: 10, number: 2, totalElements: 0, totalPages: 0 } });
  });

  it('loads one car by id', () => {
    service.getCarById(7).subscribe();

    const req = controller.expectOne(`${url}/7`);
    expect(req.request.method).toBe('GET');
    req.flush({});
  });

  it('sends relations as ids, not as nested objects, when creating a car', () => {
    const car = new Car({
      name: 'Corolla',
      model: 'XEi',
      manufactureYear: 2021,
      brand: { id: 3, name: 'Toyota', taxIdentificationNumber: 'T-1' },
      owner: { id: 9, fullName: 'Ann Lee', dateOfBirth: '1990-05-01', driversLicense: 'L-1' },
      accessories: [
        { id: 1, name: 'GPS' },
        { id: 2, name: 'Sunroof' },
      ],
    });

    service.postCar(car).subscribe();

    const req = controller.expectOne(url);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      name: 'Corolla',
      model: 'XEi',
      manufactureYear: 2021,
      brandId: 3,
      ownerId: 9,
      accessoryIds: [1, 2],
    });
    req.flush({});
  });

  it('sends null for a missing owner and an empty list for no accessories', () => {
    const car = new Car({
      name: 'Fiesta',
      model: 'S',
      manufactureYear: 2018,
      brand: { id: 4, name: 'Ford', taxIdentificationNumber: 'F-1' },
    });

    service.postCar(car).subscribe();

    const req = controller.expectOne(url);
    expect(req.request.body.ownerId).toBeNull();
    expect(req.request.body.accessoryIds).toEqual([]);
    req.flush({});
  });

  it('updates a car with the same payload format', () => {
    const car = new Car({
      name: 'Fiesta',
      model: 'S',
      manufactureYear: 2018,
      brand: { id: 4, name: 'Ford', taxIdentificationNumber: 'F-1' },
    });

    service.updateCar(5, car).subscribe();

    const req = controller.expectOne(`${url}/5`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body.brandId).toBe(4);
    req.flush({});
  });

  it('deletes a car', () => {
    service.deleteCar(5).subscribe();

    const req = controller.expectOne(`${url}/5`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
