import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject, throwError } from 'rxjs';
import Swal, { SweetAlertResult } from 'sweetalert2';
import { BrandsList } from './brands-list';
import { Brand } from '../../../models/brand';
import { BrandService } from '../../../services/brand.service';
import { Page } from '../../../models/page';
import { pageOf } from '../../../shared/pager/page-of';

describe('BrandsList states', () => {
  let fixture: ComponentFixture<BrandsList>;
  let brandServiceSpy: jasmine.SpyObj<BrandService>;
  let response$: Subject<Page<Brand>>;

  const text = () => fixture.nativeElement.textContent as string;
  const dataRows = () =>
    Array.from(fixture.nativeElement.querySelectorAll('tbody tr:not([hidden])')) as HTMLElement[];

  function create() {
    fixture = TestBed.createComponent(BrandsList);
    fixture.detectChanges();
  }

  beforeEach(() => {
    brandServiceSpy = jasmine.createSpyObj('BrandService', ['getBrandsPage']);
    response$ = new Subject<Page<Brand>>();
    brandServiceSpy.getBrandsPage.and.returnValue(response$);

    TestBed.configureTestingModule({
      providers: [{ provide: BrandService, useValue: brandServiceSpy }],
    });

    spyOn(Swal, 'fire').and.returnValue(Promise.resolve({} as SweetAlertResult));
  });

  it('shows a loading indicator while the brands are being fetched', () => {
    create();

    expect(text()).toContain('Loading...');
    expect(text()).not.toContain('No brands registered yet.');
  });

  it('shows an empty message when there are no brands', () => {
    create();

    response$.next(pageOf<Brand>([]));
    fixture.detectChanges();

    expect(text()).not.toContain('Loading...');
    expect(text()).toContain('No brands registered yet.');
  });

  it('lists the brands and hides the status row when there is data', () => {
    create();

    response$.next(
      pageOf([
        { id: 1, name: 'Toyota', taxIdentificationNumber: 'T-1' } as Brand,
        { id: 2, name: 'Ford', taxIdentificationNumber: 'F-1' } as Brand,
      ]),
    );
    fixture.detectChanges();

    expect(dataRows().length).toBe(2);
    expect(text()).toContain('Toyota');
    expect(text()).not.toContain('Loading...');
    expect(text()).not.toContain('No brands registered yet.');
  });

  it('stops loading and reports the error when the request fails', () => {
    brandServiceSpy.getBrandsPage.and.returnValue(
      throwError(() => ({ error: { message: 'Server is down' } })),
    );

    create();

    expect(text()).not.toContain('Loading...');
    expect(Swal.fire).toHaveBeenCalledWith('Error', 'Server is down', 'error');
  });

  it('gives the icon-only buttons an accessible name', () => {
    create();

    response$.next(pageOf([{ id: 1, name: 'Toyota', taxIdentificationNumber: 'T-1' } as Brand]));
    fixture.detectChanges();

    const labels = Array.from(fixture.nativeElement.querySelectorAll('tbody button')).map((b) =>
      (b as HTMLElement).getAttribute('aria-label'),
    );
    expect(labels).toEqual(['Edit brand Toyota', 'Delete brand Toyota']);
  });
});
