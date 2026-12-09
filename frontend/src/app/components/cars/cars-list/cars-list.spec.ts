import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';
import Swal, { SweetAlertOptions, SweetAlertResult } from 'sweetalert2';
import { CarsList } from './cars-list';
import { Car } from '../../../models/car';
import { Page } from '../../../models/page';
import { CarService } from '../../../services/car.service';

describe('CarsList', () => {
  let fixture: ComponentFixture<CarsList>;
  let carServiceSpy: jasmine.SpyObj<CarService>;
  let response$: Subject<Page<Car>>;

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

  const pageOf = (
    cars: Car[],
    number = 0,
    totalPages = 1,
    totalElements = cars.length,
  ): Page<Car> => ({
    content: cars,
    page: { size: 10, number, totalPages, totalElements },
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
      response$.next(pageOf(cars));
      fixture.detectChanges();
    }
  }

  /** Answers every page request on its own, so tests can move between pages. */
  function serveCars(pages: (page: number) => Page<Car>) {
    carServiceSpy.getCarsPage.and.callFake((page: number) => of(pages(page)));
  }

  const button = (label: string) =>
    Array.from(
      fixture.nativeElement.querySelectorAll('nav button') as NodeListOf<HTMLButtonElement>,
    ).find((b) => b.textContent?.trim() === label);

  beforeEach(() => {
    carServiceSpy = jasmine.createSpyObj('CarService', ['getCarsPage', 'deleteCar']);
    response$ = new Subject<Page<Car>>();
    carServiceSpy.getCarsPage.and.returnValue(response$);
    carServiceSpy.deleteCar.and.returnValue(of(undefined));

    TestBed.configureTestingModule({
      providers: [{ provide: CarService, useValue: carServiceSpy }],
    });
    spyOn(Swal, 'fire').and.returnValue(Promise.resolve({} as SweetAlertResult));
  });

  it('shows the loading state, then the empty message', () => {
    create();
    expect(text()).toContain('Loading...');

    response$.next(pageOf([]));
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

  it('hides id, model and year columns on small screens and shows model and year in the details instead', () => {
    create([withOwner]);

    const hiddenOnSmall = (selector: string) =>
      Array.from(fixture.nativeElement.querySelectorAll(selector)).every((cell) =>
        (cell as HTMLElement).classList.contains('d-none'),
      );
    const headers = Array.from(fixture.nativeElement.querySelectorAll('thead th')) as HTMLElement[];
    const header = (name: string) => headers.find((th) => th.textContent?.trim() === name)!;

    expect(header('ID').classList).toContain('d-none');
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

  describe('pagination', () => {
    it('asks for the first page of ten cars and shows no pager when everything fits', () => {
      create([withOwner]);

      expect(carServiceSpy.getCarsPage).toHaveBeenCalledOnceWith(0, 10);
      expect(text()).toContain('1 car');
      expect(text()).not.toContain('Page 1 of');
      expect(fixture.nativeElement.querySelector('nav[aria-label="Cars pages"]')).toBeNull();
    });

    it('shows the total and the page number, and moves to the next page', () => {
      serveCars((page) => pageOf([withOwner], page, 3, 25));
      create();
      fixture.detectChanges();

      expect(text()).toContain('25 cars');
      expect(text()).toContain('Page 1 of 3');
      expect(button('Previous')!.disabled).toBeTrue();

      button('Next')!.click();
      fixture.detectChanges();

      expect(carServiceSpy.getCarsPage.calls.mostRecent().args).toEqual([1, 10]);
      expect(text()).toContain('Page 2 of 3');
      expect(button('Previous')!.disabled).toBeFalse();
    });

    it('goes back with Previous and disables Next on the last page', () => {
      serveCars((page) => pageOf([withOwner], page, 2, 12));
      create();
      button('Next')!.click();
      fixture.detectChanges();

      expect(button('Next')!.disabled).toBeTrue();

      button('Previous')!.click();
      fixture.detectChanges();

      expect(carServiceSpy.getCarsPage.calls.mostRecent().args).toEqual([0, 10]);
    });

    it('shows the last page when the requested one no longer exists', () => {
      serveCars((page) => (page === 3 ? pageOf([], 3, 2, 20) : pageOf([withOwner], page, 2, 20)));
      create();

      fixture.componentInstance.loadPage(3);
      fixture.detectChanges();

      expect(carServiceSpy.getCarsPage.calls.mostRecent().args).toEqual([1, 10]);
      expect(fixture.componentInstance.paged.page).toBe(1);
      expect(text()).toContain('Page 2 of 2');
    });

    it('stops loading and reports the error when a page cannot be loaded', () => {
      carServiceSpy.getCarsPage.and.returnValue(
        throwError(() => ({ error: { message: 'Server is down' } })),
      );

      create();

      expect(text()).not.toContain('Loading...');
      expect(Swal.fire).toHaveBeenCalledWith('Error', 'Server is down', 'error');
    });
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

    it('deletes the car and reloads the page once confirmed', async () => {
      (Swal.fire as jasmine.Spy).and.returnValue(
        Promise.resolve({ isConfirmed: true } as SweetAlertResult),
      );
      serveCars((page) =>
        pageOf(page === 0 && carServiceSpy.deleteCar.calls.count() ? [] : [free]),
      );
      create();

      fixture.componentInstance.confirmDelete(free);
      await fixture.whenStable();
      fixture.detectChanges();

      expect(carServiceSpy.deleteCar).toHaveBeenCalledWith(2);
      expect(carServiceSpy.getCarsPage).toHaveBeenCalledTimes(2);
      expect(fixture.componentInstance.paged.items).toEqual([]);
    });

    it('steps back a page when the last car of the last page is deleted', async () => {
      (Swal.fire as jasmine.Spy).and.returnValue(
        Promise.resolve({ isConfirmed: true } as SweetAlertResult),
      );
      serveCars((page) => pageOf([page === 2 ? free : withOwner], page, 3, 21));
      create();
      fixture.componentInstance.loadPage(2);

      fixture.componentInstance.confirmDelete(free);
      await fixture.whenStable();

      expect(carServiceSpy.getCarsPage.calls.mostRecent().args).toEqual([1, 10]);
    });

    it('keeps the car when the confirmation is cancelled', async () => {
      (Swal.fire as jasmine.Spy).and.returnValue(
        Promise.resolve({ isConfirmed: false } as SweetAlertResult),
      );
      create([free]);

      fixture.componentInstance.confirmDelete(free);
      await fixture.whenStable();

      expect(carServiceSpy.deleteCar).not.toHaveBeenCalled();
      expect(fixture.componentInstance.paged.items.length).toBe(1);
    });
  });
});
