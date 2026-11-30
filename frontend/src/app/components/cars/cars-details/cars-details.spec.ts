import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import Swal, { SweetAlertResult } from 'sweetalert2';
import { CarsDetails } from './cars-details';
import { Car } from '../../../models/car';
import { Brand } from '../../../models/brand';
import { Accessory } from '../../../models/accessory';
import { Owner } from '../../../models/owner';
import { CarService } from '../../../services/car.service';
import { BrandService } from '../../../services/brand.service';
import { AccessoryService } from '../../../services/accessory.service';
import { OwnerService } from '../../../services/owner.service';

describe('CarsDetails form', () => {
  let fixture: ComponentFixture<CarsDetails>;
  let carServiceSpy: jasmine.SpyObj<CarService>;

  const toyota: Brand = { id: 1, name: 'Toyota', taxIdentificationNumber: 'T-1' };
  const ford: Brand = { id: 2, name: 'Ford', taxIdentificationNumber: 'F-1' };
  const gps: Accessory = { id: 10, name: 'GPS' };
  const sunroof: Accessory = { id: 11, name: 'Sunroof' };
  const ann: Owner = { id: 5, fullName: 'Ann Lee', driversLicense: 'L-1' };

  const el = (selector: string) => fixture.nativeElement.querySelector(selector) as HTMLElement;
  const input = (id: string) => el(`#${id}`) as HTMLInputElement;
  const errorOf = (id: string) => el(`#${id}-error`)?.textContent?.trim();

  async function settle() {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  async function type(id: string, value: string) {
    input(id).value = value;
    input(id).dispatchEvent(new Event('input'));
    await settle();
  }

  async function chooseBrand(index: number) {
    const select = el('#brand') as HTMLSelectElement;
    select.selectedIndex = index;
    select.dispatchEvent(new Event('change'));
    await settle();
  }

  async function submit() {
    el('form').dispatchEvent(new Event('submit'));
    await settle();
  }

  async function create(car: Car = new Car({ name: '', model: '' })) {
    fixture = TestBed.createComponent(CarsDetails);
    fixture.componentRef.setInput('car', car);
    await settle();
  }

  beforeEach(() => {
    carServiceSpy = jasmine.createSpyObj('CarService', ['postCar', 'updateCar']);
    carServiceSpy.postCar.and.returnValue(of(new Car()));
    carServiceSpy.updateCar.and.returnValue(of(new Car()));

    const brandServiceSpy = jasmine.createSpyObj('BrandService', ['getAllBrands']);
    brandServiceSpy.getAllBrands.and.returnValue(of([toyota, ford]));
    const accessoryServiceSpy = jasmine.createSpyObj('AccessoryService', ['getAllAccessories']);
    accessoryServiceSpy.getAllAccessories.and.returnValue(of([gps, sunroof]));
    const ownerServiceSpy = jasmine.createSpyObj('OwnerService', ['getAvailableOwners']);
    ownerServiceSpy.getAvailableOwners.and.returnValue(of([ann]));

    TestBed.configureTestingModule({
      providers: [
        { provide: CarService, useValue: carServiceSpy },
        { provide: BrandService, useValue: brandServiceSpy },
        { provide: AccessoryService, useValue: accessoryServiceSpy },
        { provide: OwnerService, useValue: ownerServiceSpy },
      ],
    });
    spyOn(Swal, 'fire').and.returnValue(Promise.resolve({} as SweetAlertResult));
  });

  it('does not call the API and lists the missing required fields', async () => {
    await create();

    await submit();

    expect(carServiceSpy.postCar).not.toHaveBeenCalled();
    expect(errorOf('carName')).toBe('Name is required.');
    expect(errorOf('carModel')).toBe('Model is required.');
    expect(errorOf('brand')).toBe('Brand is required.');
  });

  it('rejects a manufacture year outside the allowed range', async () => {
    await create();
    const year = new Date().getFullYear();

    await type('manufactureYear', '1800');
    await submit();
    expect(errorOf('manufactureYear')).toBe('Manufacture Year must be 1886 or more.');

    await type('manufactureYear', String(year + 1));
    expect(errorOf('manufactureYear')).toBe(`Manufacture Year must be ${year} or less.`);

    await type('manufactureYear', String(year));
    expect(errorOf('manufactureYear')).toBeUndefined();
  });

  it('offers the loaded brands and the owners without a car', async () => {
    await create();

    const brandOptions = Array.from(el('#brand').querySelectorAll('option')).map((o) =>
      o.textContent?.trim(),
    );
    // the form lists the brands alphabetically
    expect(brandOptions).toEqual(['Select a Brand', 'Ford', 'Toyota']);
    expect(el('#carOwner').textContent).toContain('Ann Lee');
    expect(el('#carOwner').textContent).toContain('Unassigned');
  });

  it('creates a car with the chosen brand and accessories', async () => {
    await create();
    const emitted: (Car | undefined)[] = [];
    fixture.componentInstance.return.subscribe((car) => emitted.push(car));

    await type('carName', 'Corolla');
    await type('carModel', 'XEi');
    await chooseBrand(2); // 0 is the placeholder, 1 is Ford, 2 is Toyota
    (el('#accessory-10') as HTMLInputElement).click();
    await settle();

    await submit();

    expect(carServiceSpy.postCar).toHaveBeenCalledTimes(1);
    const sent = carServiceSpy.postCar.calls.mostRecent().args[0];
    expect(sent.name).toBe('Corolla');
    expect(sent.model).toBe('XEi');
    expect(sent.brand?.id).toBe(1);
    expect(sent.accessories.map((a) => a.id)).toEqual([10]);
    expect(emitted.length).toBe(1);
  });

  it('removes an accessory again when it is unchecked', async () => {
    await create();
    const checkbox = el('#accessory-10') as HTMLInputElement;

    checkbox.click();
    await settle();
    expect(fixture.componentInstance.car.accessories.map((a) => a.id)).toEqual([10]);

    checkbox.click();
    await settle();
    expect(fixture.componentInstance.car.accessories).toEqual([]);
  });

  it('updates (instead of creating) when the car already exists', async () => {
    await create(
      new Car({
        id: 42,
        name: 'Corolla',
        model: 'XEi',
        manufactureYear: 2020,
        brand: { ...toyota },
      }),
    );

    await submit();

    expect(carServiceSpy.postCar).not.toHaveBeenCalled();
    expect(carServiceSpy.updateCar).toHaveBeenCalledWith(
      42,
      jasmine.objectContaining({ name: 'Corolla' }),
    );
    expect(el('h3').textContent).toContain('Edit Car');
  });

  it('keeps the current owner selectable even though that owner already has a car', async () => {
    const current: Owner = { id: 99, fullName: 'Current Owner', driversLicense: 'L-99' };
    await create(new Car({ name: 'Fiesta', model: 'S', brand: { ...ford }, owner: current }));

    expect(el('#carOwner').textContent).toContain('Current Owner');
  });

  it('groups the accessories in a fieldset with a legend', async () => {
    await create();

    expect(el('fieldset legend').textContent).toContain('Accessories');
    expect(el('fieldset').querySelectorAll('input[type=checkbox]').length).toBe(2);
  });
});
