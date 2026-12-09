import { Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Observable, Subject, throwError } from 'rxjs';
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
 * Owners, accessories and users share the same list behavior: a loading row, an empty
 * message, the rows, and an error that ends the loading state. The brand and car lists
 * have their own specs.
 */
interface ListCase {
  label: string;
  component: Type<unknown>;
  emptyMessage: string;
  sampleRecord: object;
  sampleText: string;
  /** Registers the fake service (and anything else the screen needs) and returns its loader. */
  provide: (response$: Observable<unknown>) => unknown[];
}

const cases: ListCase[] = [
  {
    label: 'OwnersList',
    component: OwnersList,
    emptyMessage: 'No owners registered yet.',
    sampleRecord: { id: 1, fullName: 'Ann Lee', dateOfBirth: '1990-05-01', driversLicense: 'L-1' },
    sampleText: 'Ann Lee',
    provide: (response$) => {
      const spy = jasmine.createSpyObj('OwnerService', ['getOwnersPage']);
      spy.getOwnersPage.and.returnValue(response$);
      return [{ provide: OwnerService, useValue: spy }];
    },
  },
  {
    label: 'AccessoriesList',
    component: AccessoriesList,
    emptyMessage: 'No accessories registered yet.',
    sampleRecord: { id: 1, name: 'Sunroof' },
    sampleText: 'Sunroof',
    provide: (response$) => {
      const spy = jasmine.createSpyObj('AccessoryService', ['getAccessoriesPage']);
      spy.getAccessoriesPage.and.returnValue(response$);
      return [{ provide: AccessoryService, useValue: spy }];
    },
  },
  {
    label: 'UsersList',
    component: UsersList,
    emptyMessage: 'No users found.',
    sampleRecord: { id: 1, fullName: 'Jane Doe', username: 'jane', role: 'ROLE_ADMIN' },
    sampleText: 'jane',
    provide: (response$) => {
      const users = jasmine.createSpyObj('UserService', ['getUsersPage']);
      users.getUsersPage.and.returnValue(response$);
      const login = jasmine.createSpyObj('LoginService', ['hasRole']);
      login.hasRole.and.returnValue(true); // the users screen is admin only
      return [
        { provide: UserService, useValue: users },
        { provide: LoginService, useValue: login },
      ];
    },
  },
];

for (const spec of cases) {
  describe(`${spec.label} states`, () => {
    let fixture: ComponentFixture<unknown>;
    let response$: Subject<unknown>;

    const text = () => fixture.nativeElement.textContent as string;
    const dataRows = () =>
      Array.from(fixture.nativeElement.querySelectorAll('tbody tr:not([hidden])'));

    function create() {
      fixture = TestBed.createComponent(spec.component);
      fixture.detectChanges();
    }

    beforeEach(() => {
      response$ = new Subject<unknown>();
      TestBed.configureTestingModule({ providers: spec.provide(response$) });
      spyOn(Swal, 'fire').and.returnValue(Promise.resolve({} as SweetAlertResult));
    });

    it('shows a loading indicator while fetching', () => {
      create();

      expect(text()).toContain('Loading...');
      expect(text()).not.toContain(spec.emptyMessage);
    });

    it('shows the empty message when there is nothing to list', () => {
      create();

      response$.next(pageOf([]));
      fixture.detectChanges();

      expect(text()).not.toContain('Loading...');
      expect(text()).toContain(spec.emptyMessage);
    });

    it('lists the records and hides the status row', () => {
      create();

      response$.next(pageOf([spec.sampleRecord]));
      fixture.detectChanges();

      expect(dataRows().length).toBe(1);
      expect(text()).toContain(spec.sampleText);
      expect(text()).not.toContain('Loading...');
      expect(text()).not.toContain(spec.emptyMessage);
    });

    it('shows the total and a pager when the records span several pages', () => {
      create();

      response$.next(pageOf([spec.sampleRecord], 0, 3, 25));
      fixture.detectChanges();

      expect(text()).toContain('25 ');
      expect(text()).toContain('Page 1 of 3');
      expect(fixture.nativeElement.querySelector('nav button')).not.toBeNull();
    });

    it('describes the table and its columns for assistive technology', () => {
      create();

      expect(fixture.nativeElement.querySelector('table caption')).not.toBeNull();
      const headers = Array.from(fixture.nativeElement.querySelectorAll('thead th'));
      expect(headers.length).toBeGreaterThan(0);
      expect(headers.every((th) => (th as HTMLElement).getAttribute('scope') === 'col')).toBeTrue();
    });
  });

  describe(`${spec.label} errors`, () => {
    it('stops loading and reports the failure', () => {
      const failing = throwError(() => ({ error: { message: 'Server is down' } }));
      TestBed.configureTestingModule({ providers: spec.provide(failing) });
      const fire = spyOn(Swal, 'fire').and.returnValue(Promise.resolve({} as SweetAlertResult));

      const fixture = TestBed.createComponent(spec.component);
      fixture.detectChanges();

      expect(fixture.nativeElement.textContent).not.toContain('Loading...');
      expect(fire).toHaveBeenCalled();
    });
  });
}
