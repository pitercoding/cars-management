import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import Swal, { SweetAlertResult } from 'sweetalert2';
import { OwnersDetails } from './owners-details';
import { Owner } from '../../../models/owner';
import { OwnerService } from '../../../services/owner.service';

describe('OwnersDetails form', () => {
  let fixture: ComponentFixture<OwnersDetails>;
  let serviceSpy: jasmine.SpyObj<OwnerService>;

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

  async function submit() {
    el('form').dispatchEvent(new Event('submit'));
    await settle();
  }

  async function create(owner?: Partial<Owner>) {
    fixture = TestBed.createComponent(OwnersDetails);
    if (owner) {
      fixture.componentRef.setInput('owner', Object.assign(new Owner(), owner));
    }
    await settle();
  }

  async function fillValidForm() {
    await type('ownerName', 'Racha Cuca');
    await type('ownerDateOfBirth', '1990-05-01');
    await type('ownerDriversLicense', 'LIC-1');
  }

  beforeEach(() => {
    serviceSpy = jasmine.createSpyObj('OwnerService', ['postOwner', 'updateOwner']);
    serviceSpy.postOwner.and.returnValue(of({} as Owner));
    serviceSpy.updateOwner.and.returnValue(of({} as Owner));

    TestBed.configureTestingModule({
      providers: [{ provide: OwnerService, useValue: serviceSpy }],
    });
    spyOn(Swal, 'fire').and.returnValue(Promise.resolve({} as SweetAlertResult));
  });

  it('does not call the API and shows the errors when required fields are empty', async () => {
    await create();

    await submit();

    expect(serviceSpy.postOwner).not.toHaveBeenCalled();
    expect(errorOf('ownerName')).toBe('Full Name is required.');
    expect(errorOf('ownerDateOfBirth')).toBe('Date of Birth is required.');
    expect(errorOf('ownerDriversLicense')).toBe("Driver's License is required.");
  });

  it('creates a new owner and tells the list to refresh', async () => {
    await create();
    const returned = jasmine.createSpy('return');
    fixture.componentInstance.return.subscribe(returned);

    await fillValidForm();
    await submit();

    expect(serviceSpy.postOwner).toHaveBeenCalledTimes(1);
    expect(serviceSpy.postOwner.calls.mostRecent().args[0]).toEqual(
      jasmine.objectContaining({
        fullName: 'Racha Cuca',
        dateOfBirth: '1990-05-01',
        driversLicense: 'LIC-1',
      }),
    );
    expect(serviceSpy.updateOwner).not.toHaveBeenCalled();
    expect(returned).toHaveBeenCalledTimes(1);
  });

  it('updates instead of creating when the owner already has an id', async () => {
    await create({
      id: 3,
      fullName: 'Quase Nada',
      dateOfBirth: '1985-01-02',
      driversLicense: 'L-9',
    });

    expect(el('h3').textContent).toContain('Edit Owner');
    await type('ownerName', 'Quase Nada Jr');
    await submit();

    expect(serviceSpy.updateOwner).toHaveBeenCalledWith(
      3,
      jasmine.objectContaining({ fullName: 'Quase Nada Jr', driversLicense: 'L-9' }),
    );
    expect(serviceSpy.postOwner).not.toHaveBeenCalled();
  });

  it('shows the server message and stays open when saving fails', async () => {
    serviceSpy.postOwner.and.returnValue(
      throwError(() => ({ error: { message: 'This driver license is already registered' } })),
    );
    await create();
    const returned = jasmine.createSpy('return');
    fixture.componentInstance.return.subscribe(returned);

    await fillValidForm();
    await submit();

    expect(Swal.fire).toHaveBeenCalledWith(
      'Error',
      'This driver license is already registered',
      'error',
    );
    expect(returned).not.toHaveBeenCalled();
  });

  it('rejects a name longer than the database allows', async () => {
    await create();

    await type('ownerName', 'x'.repeat(256));
    await type('ownerDateOfBirth', '1990-05-01');
    await type('ownerDriversLicense', 'LIC-1');
    await submit();

    expect(serviceSpy.postOwner).not.toHaveBeenCalled();
    expect(errorOf('ownerName')).toContain('at most 255 characters');
  });
});
