import { Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import Swal, { SweetAlertResult } from 'sweetalert2';
import { OwnersList } from './owners/owners-list/owners-list';
import { AccessoriesList } from './accessories/accessories-list/accessories-list';
import { UsersList } from '../auth/components/users-list/users-list';
import { OwnerService } from '../services/owner.service';
import { AccessoryService } from '../services/accessory.service';
import { UserService } from '../auth/services/user.service';
import { LoginService } from '../auth/services/login.service';
import { pageOf } from '../shared/pager/page-of';

/**
 * Deleting a record from the owners, accessories and users lists: the user must confirm,
 * the row only disappears after the server accepts the deletion, and a refusal is reported.
 * (The loading, empty and error states of the same lists are in list-screens.spec.ts.)
 */
interface DeleteCase {
  label: string;
  component: Type<unknown>;
  deletedText: string;
  keptText: string;
  deleteSpy: () => jasmine.Spy;
  /** Registers the fake services; `remove$` is what the delete call returns. */
  provide: (remove$: Observable<void>) => unknown[];
}

let currentDelete: jasmine.Spy;

const cases: DeleteCase[] = [
  {
    label: 'OwnersList',
    component: OwnersList,
    deletedText: 'Racha Cuca',
    keptText: 'Tripa Seca',
    deleteSpy: () => currentDelete,
    provide: (remove$) => {
      const spy = jasmine.createSpyObj('OwnerService', ['getOwnersPage', 'deleteOwner']);
      const rows = [
        { id: 1, fullName: 'Racha Cuca', dateOfBirth: '1990-05-01', driversLicense: 'L-1' },
        { id: 2, fullName: 'Tripa Seca', dateOfBirth: '1988-03-04', driversLicense: 'L-2' },
      ];
      spy.deleteOwner.and.returnValue(remove$);
      // Once a deletion was requested, the server no longer lists the first row.
      spy.getOwnersPage.and.callFake(() =>
        of(pageOf(spy.deleteOwner.calls.count() ? rows.slice(1) : rows)),
      );
      currentDelete = spy.deleteOwner;
      return [{ provide: OwnerService, useValue: spy }];
    },
  },
  {
    label: 'AccessoriesList',
    component: AccessoriesList,
    deletedText: 'Sunroof',
    keptText: 'Leather seats',
    deleteSpy: () => currentDelete,
    provide: (remove$) => {
      const spy = jasmine.createSpyObj('AccessoryService', [
        'getAccessoriesPage',
        'deleteAccessory',
      ]);
      const rows = [
        { id: 1, name: 'Sunroof' },
        { id: 2, name: 'Leather seats' },
      ];
      spy.deleteAccessory.and.returnValue(remove$);
      // Once a deletion was requested, the server no longer lists the first row.
      spy.getAccessoriesPage.and.callFake(() =>
        of(pageOf(spy.deleteAccessory.calls.count() ? rows.slice(1) : rows)),
      );
      currentDelete = spy.deleteAccessory;
      return [{ provide: AccessoryService, useValue: spy }];
    },
  },
  {
    label: 'UsersList',
    component: UsersList,
    deletedText: 'alma.negra',
    keptText: 'poucas.trancas',
    deleteSpy: () => currentDelete,
    provide: (remove$) => {
      const users = jasmine.createSpyObj('UserService', ['getUsersPage', 'deleteUser']);
      const rows = [
        { id: 1, fullName: 'Alma Negra', username: 'alma.negra', role: 'ROLE_STANDARD_USER' },
        { id: 2, fullName: 'Poucas Trancas', username: 'poucas.trancas', role: 'ROLE_ADMIN' },
      ];
      users.deleteUser.and.returnValue(remove$);
      // Once a deletion was requested, the server no longer lists the first row.
      users.getUsersPage.and.callFake(() =>
        of(pageOf(users.deleteUser.calls.count() ? rows.slice(1) : rows)),
      );
      currentDelete = users.deleteUser;
      const login = jasmine.createSpyObj('LoginService', ['hasRole']);
      login.hasRole.and.returnValue(true);
      return [
        { provide: UserService, useValue: users },
        { provide: LoginService, useValue: login },
      ];
    },
  },
];

for (const spec of cases) {
  describe(`${spec.label} delete`, () => {
    let fixture: ComponentFixture<unknown>;
    let fire: jasmine.Spy;

    const text = () => fixture.nativeElement.textContent as string;

    /** Answers the confirmation dialog; every other dialog just resolves. */
    function answerConfirmation(confirmed: boolean) {
      fire.and.callFake((options: unknown) =>
        Promise.resolve({
          isConfirmed: typeof options === 'object' && confirmed,
        } as SweetAlertResult),
      );
    }

    async function clickDeleteOnFirstRow() {
      const button = fixture.nativeElement.querySelector(
        'tbody button[aria-label^="Delete"]',
      ) as HTMLButtonElement;
      button.click();
      await fixture.whenStable();
      fixture.detectChanges();
    }

    function create(remove$: Observable<void>) {
      TestBed.configureTestingModule({ providers: spec.provide(remove$) });
      fire = spyOn(Swal, 'fire');
      answerConfirmation(true);
      fixture = TestBed.createComponent(spec.component);
      fixture.detectChanges();
    }

    it('removes the row and confirms after the user agrees and the server accepts', async () => {
      create(of(undefined));

      await clickDeleteOnFirstRow();

      expect(spec.deleteSpy()).toHaveBeenCalledWith(1);
      expect(text()).not.toContain(spec.deletedText);
      expect(text()).toContain(spec.keptText);
      expect(fire).toHaveBeenCalledWith('Successfully deleted!', '', 'success');
    });

    it('does nothing when the user cancels the confirmation', async () => {
      create(of(undefined));
      answerConfirmation(false);

      await clickDeleteOnFirstRow();

      expect(spec.deleteSpy()).not.toHaveBeenCalled();
      expect(text()).toContain(spec.deletedText);
    });

    it('keeps the row and reports the problem when the server refuses', async () => {
      create(throwError(() => ({ error: { message: 'Still in use' } })));

      await clickDeleteOnFirstRow();

      expect(spec.deleteSpy()).toHaveBeenCalledWith(1);
      expect(text()).toContain(spec.deletedText);
      const errorCall = fire.calls
        .allArgs()
        .find((args) => args[0] === 'Error' || String(args[0]).startsWith('Failed to delete'));
      expect(errorCall).toBeDefined();
    });
  });
}

describe('UsersList access control', () => {
  it('sends a user without the admin role away and never loads the users', async () => {
    const users = jasmine.createSpyObj('UserService', ['getUsersPage']);
    const login = jasmine.createSpyObj('LoginService', ['hasRole']);
    login.hasRole.and.returnValue(false);
    TestBed.configureTestingModule({
      providers: [
        { provide: UserService, useValue: users },
        { provide: LoginService, useValue: login },
      ],
    });
    const router = TestBed.inject(Router);
    const navigate = spyOn(router, 'navigate').and.resolveTo(true);
    const fire = spyOn(Swal, 'fire').and.returnValue(Promise.resolve({} as SweetAlertResult));

    TestBed.createComponent(UsersList);
    await Promise.resolve();
    await Promise.resolve();

    expect(login.hasRole).toHaveBeenCalledWith('ROLE_ADMIN');
    expect(users.getUsersPage).not.toHaveBeenCalled();
    expect(fire).toHaveBeenCalledWith(
      'Access Denied',
      'You do not have permission to access this page.',
      'warning',
    );
    expect(navigate).toHaveBeenCalledWith(['/admin/cars']);
  });
});
