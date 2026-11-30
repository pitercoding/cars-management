import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import Swal, { SweetAlertResult } from 'sweetalert2';
import { BrandsDetails } from './brands-details';
import { Brand } from '../../../models/brand';
import { BrandService } from '../../../services/brand.service';

describe('BrandsDetails form', () => {
  let fixture: ComponentFixture<BrandsDetails>;
  let brandServiceSpy: jasmine.SpyObj<BrandService>;

  const el = (selector: string) => fixture.nativeElement.querySelector(selector) as HTMLElement;
  const input = (id: string) => el(`#${id}`) as HTMLInputElement;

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

  async function submit() {
    el('form').dispatchEvent(new Event('submit'));
    await settle();
  }

  beforeEach(async () => {
    brandServiceSpy = jasmine.createSpyObj('BrandService', ['postBrand', 'updateBrand']);
    brandServiceSpy.postBrand.and.returnValue(of({} as Brand));
    brandServiceSpy.updateBrand.and.returnValue(of({} as Brand));

    TestBed.configureTestingModule({
      providers: [{ provide: BrandService, useValue: brandServiceSpy }],
    });
    spyOn(Swal, 'fire').and.returnValue(Promise.resolve({} as SweetAlertResult));

    fixture = TestBed.createComponent(BrandsDetails);
    await settle();
  });

  it('does not call the API and shows the errors when required fields are empty', async () => {
    await submit();

    expect(brandServiceSpy.postBrand).not.toHaveBeenCalled();
    expect(el('#brandName-error')?.textContent).toContain('Name is required.');
    expect(el('#brandTaxId-error')?.textContent).toContain(
      'Tax Identification Number is required.',
    );
  });

  it('moves the focus to the first invalid field', async () => {
    const focusSpy = spyOn(input('brandName'), 'focus');

    await submit();
    await new Promise((resolve) => setTimeout(resolve, 100));

    expect(focusSpy).toHaveBeenCalled();
  });

  it('saves when the form is valid', async () => {
    await type('brandName', 'Toyota');
    await type('brandTaxId', 'TAX-1');

    await submit();

    expect(brandServiceSpy.postBrand).toHaveBeenCalledTimes(1);
    expect(brandServiceSpy.postBrand.calls.mostRecent().args[0]).toEqual(
      jasmine.objectContaining({ name: 'Toyota', taxIdentificationNumber: 'TAX-1' }),
    );
    expect(el('#brandName-error')).toBeNull();
  });

  it('rejects a value longer than the database allows', async () => {
    await type('brandName', 'x'.repeat(256));
    await type('brandTaxId', 'TAX-1');

    await submit();

    expect(brandServiceSpy.postBrand).not.toHaveBeenCalled();
    expect(el('#brandName-error')?.textContent).toContain('at most 255 characters');
  });
});
