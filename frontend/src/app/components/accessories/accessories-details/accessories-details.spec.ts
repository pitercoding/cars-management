import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import Swal, { SweetAlertResult } from 'sweetalert2';
import { AccessoriesDetails } from './accessories-details';
import { Accessory } from '../../../models/accessory';
import { AccessoryService } from '../../../services/accessory.service';

describe('AccessoriesDetails form', () => {
  let fixture: ComponentFixture<AccessoriesDetails>;
  let serviceSpy: jasmine.SpyObj<AccessoryService>;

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

  async function create(accessory?: Partial<Accessory>) {
    fixture = TestBed.createComponent(AccessoriesDetails);
    if (accessory) {
      fixture.componentRef.setInput('accessory', Object.assign(new Accessory(), accessory));
    }
    await settle();
  }

  beforeEach(() => {
    serviceSpy = jasmine.createSpyObj('AccessoryService', ['postAccessory', 'updateAccessory']);
    serviceSpy.postAccessory.and.returnValue(of({} as Accessory));
    serviceSpy.updateAccessory.and.returnValue(of({} as Accessory));

    TestBed.configureTestingModule({
      providers: [{ provide: AccessoryService, useValue: serviceSpy }],
    });
    spyOn(Swal, 'fire').and.returnValue(Promise.resolve({} as SweetAlertResult));
  });

  it('does not call the API and shows the error when the name is empty', async () => {
    await create();

    await submit();

    expect(serviceSpy.postAccessory).not.toHaveBeenCalled();
    expect(el('#accessoryName-error')?.textContent).toContain('Name is required.');
  });

  it('creates a new accessory and tells the list to refresh', async () => {
    await create();
    const returned = jasmine.createSpy('return');
    fixture.componentInstance.return.subscribe(returned);

    await type('accessoryName', 'Sunroof');
    await submit();

    expect(serviceSpy.postAccessory).toHaveBeenCalledTimes(1);
    expect(serviceSpy.postAccessory.calls.mostRecent().args[0]).toEqual(
      jasmine.objectContaining({ name: 'Sunroof' }),
    );
    expect(serviceSpy.updateAccessory).not.toHaveBeenCalled();
    expect(returned).toHaveBeenCalledTimes(1);
  });

  it('updates instead of creating when the accessory already has an id', async () => {
    await create({ id: 7, name: 'GPS' });

    expect(el('h3').textContent).toContain('Edit Accessory');
    await type('accessoryName', 'GPS Pro');
    await submit();

    expect(serviceSpy.updateAccessory).toHaveBeenCalledWith(
      7,
      jasmine.objectContaining({ name: 'GPS Pro' }),
    );
    expect(serviceSpy.postAccessory).not.toHaveBeenCalled();
  });

  it('shows the server message and stays open when saving fails', async () => {
    serviceSpy.postAccessory.and.returnValue(
      throwError(() => ({ error: { message: 'An accessory with this name already exists' } })),
    );
    await create();
    const returned = jasmine.createSpy('return');
    fixture.componentInstance.return.subscribe(returned);

    await type('accessoryName', 'GPS');
    await submit();

    expect(Swal.fire).toHaveBeenCalledWith(
      'Error',
      'An accessory with this name already exists',
      'error',
    );
    expect(returned).not.toHaveBeenCalled();
  });

  it('rejects a name longer than the database allows', async () => {
    await create();

    await type('accessoryName', 'x'.repeat(256));
    await submit();

    expect(serviceSpy.postAccessory).not.toHaveBeenCalled();
    expect(el('#accessoryName-error')?.textContent).toContain('at most 255 characters');
  });
});
