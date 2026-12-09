import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject, of } from 'rxjs';
import Swal, { SweetAlertOptions, SweetAlertResult } from 'sweetalert2';
import { CarsList } from './cars-list';
import { Car } from '../../../models/car';
import { CarService } from '../../../services/car.service';

describe('CarsList', () => {
  let fixture: ComponentFixture<CarsList>;
  let carServiceSpy: jasmine.SpyObj<CarService>;
  let response$: Subject<Car[]>;

  const withOwner = new Car({
    id: 1,
    name: 'Corolla',
    model: 'XEi',
    manufactureYear: 2021,
    brand: { id: 1, name: 'Toyota', taxIdentificationNumber: 'T-1' },
    owner: { id: 5, fullName: 'Ann Lee', driversLicense: 'L-1' },
    accessories: [{ id: 10, name: 'GPS' }],
  });
  const free = new Car({
    id: 2,
    name: 'Fiesta',
    model: 'S',
    manufactureYear: 2018,
    brand: { id: 2, name: 'Ford', taxIdentificationNumber: 'F-1' },
  });

  const text = () => fixture.nativeElement.textContent as string;
  const dataRows = () =>
    Array.from(fixture.nativeElement.querySelectorAll('tbody tr:not([hidden])')) as HTMLElement[];
  const detailsButton = (index: number) =>
    fixture.nativeElement.querySelectorAll('button[title=Details]')[index] as HTMLButtonElement;

  function create(cars?: Car[]) {
    fixture = TestBed.createComponent(CarsList);
    fixture.detectChanges();
    if (cars) {
      response$.next(cars);
      fixture.detectChanges();
    }
  }

  beforeEach(() => {
    carServiceSpy = jasmine.createSpyObj('CarService', ['getAllCars', 'deleteCar']);
    response$ = new Subject<Car[]>();
    carServiceSpy.getAllCars.and.returnValue(response$);
    carServiceSpy.deleteCar.and.returnValue(of(undefined));

    TestBed.configureTestingModule({
      providers: [{ provide: CarService, useValue: carServiceSpy }],
    });
    spyOn(Swal, 'fire').and.returnValue(Promise.resolve({} as SweetAlertResult));
  });

  it('shows the loading state, then the empty message', () => {
    create();
    expect(text()).toContain('Loading...');

    response$.next([]);
    fixture.detectChanges();

    expect(text()).not.toContain('Loading...');
    expect(text()).toContain('No cars registered yet.');
  });

  it('lists the cars with their brand', () => {
    create([withOwner, free]);

    expect(dataRows().length).toBe(2);
    expect(text()).toContain('Corolla');
    expect(text()).toContain('Toyota');
  });

  it('hides model and year columns on small screens and shows them in the details instead', () => {
    create([withOwner]);

    const hiddenOnSmall = (selector: string) =>
      Array.from(fixture.nativeElement.querySelectorAll(selector)).every((cell) =>
        (cell as HTMLElement).classList.contains('d-none'),
      );
    const headers = Array.from(fixture.nativeElement.querySelectorAll('thead th')) as HTMLElement[];
    const header = (name: string) => headers.find((th) => th.textContent?.trim() === name)!;

    expect(header('Model').classList).toContain('d-none');
    expect(header('Manufacture Year').classList).toContain('d-none');
    expect(header('Name').classList).not.toContain('d-none');
    expect(header('Brand').classList).not.toContain('d-none');
    expect(hiddenOnSmall('tbody tr:first-child td:nth-child(3)')).toBeTrue();
    expect(hiddenOnSmall('tbody tr:first-child td:nth-child(4)')).toBeTrue();

    detailsButton(0).click();
    fixture.detectChanges();

    const smallOnly = fixture.nativeElement.querySelector('.d-sm-none') as HTMLElement;
    expect(smallOnly.textContent).toContain('XEi');
    expect(smallOnly.textContent).toContain('2021');
  });

  it('gives the details button a name and an expanded state that follows the click', () => {
    create([withOwner, free]);

    expect(detailsButton(0).getAttribute('aria-label')).toBe('Show details of car Corolla');
    expect(detailsButton(0).getAttribute('aria-expanded')).toBe('false');

    detailsButton(0).click();
    fixture.detectChanges();

    expect(detailsButton(0).getAttribute('aria-label')).toBe('Hide details of car Corolla');
    expect(detailsButton(0).getAttribute('aria-expanded')).toBe('true');
    expect(text()).toContain('Ann Lee');
    expect(text()).toContain('GPS');
  });

  it('shows that a car without owner or accessories has none', () => {
    create([free]);

    detailsButton(0).click();
    fixture.detectChanges();

    expect(text()).toContain('Unassigned');
    expect(text()).toContain('No accessories');
  });

  describe('deleting', () => {
    it('explains what blocks the deletion of a car that has an owner or accessories', () => {
      const fire = Swal.fire as jasmine.Spy;
      create([withOwner]);

      fixture.componentInstance.confirmDelete(withOwner);

      const options = fire.calls.mostRecent().args[0] as SweetAlertOptions;
      expect(String(options.text)).toContain('related data');
      expect(String(options.text)).toContain('- Owner');
      expect(String(options.text)).toContain('- Accessories');
    });

    it('deletes the car and removes it from the list once confirmed', async () => {
      (Swal.fire as jasmine.Spy).and.returnValue(
        Promise.resolve({ isConfirmed: true } as SweetAlertResult),
      );
      create([free]);

      fixture.componentInstance.confirmDelete(free);
      await fixture.whenStable();
      fixture.detectChanges();

      expect(carServiceSpy.deleteCar).toHaveBeenCalledWith(2);
      expect(fixture.componentInstance.list).toEqual([]);
    });

    it('keeps the car when the confirmation is cancelled', async () => {
      (Swal.fire as jasmine.Spy).and.returnValue(
        Promise.resolve({ isConfirmed: false } as SweetAlertResult),
      );
      create([free]);

      fixture.componentInstance.confirmDelete(free);
      await fixture.whenStable();

      expect(carServiceSpy.deleteCar).not.toHaveBeenCalled();
      expect(fixture.componentInstance.list.length).toBe(1);
    });
  });
});
