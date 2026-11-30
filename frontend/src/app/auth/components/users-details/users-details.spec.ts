import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import Swal, { SweetAlertResult } from 'sweetalert2';
import { UsersDetails } from './users-details';
import { User } from '../../user';
import { UserService } from '../../services/user.service';

describe('UsersDetails form', () => {
  let fixture: ComponentFixture<UsersDetails>;
  let userServiceSpy: jasmine.SpyObj<UserService>;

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

  async function create(user: Partial<User>) {
    fixture = TestBed.createComponent(UsersDetails);
    fixture.componentRef.setInput('user', Object.assign(new User(), user));
    await settle();
  }

  beforeEach(() => {
    userServiceSpy = jasmine.createSpyObj('UserService', ['postUser', 'updateUser']);
    userServiceSpy.postUser.and.returnValue(of(new User()));
    userServiceSpy.updateUser.and.returnValue(of(new User()));

    TestBed.configureTestingModule({
      providers: [{ provide: UserService, useValue: userServiceSpy }],
    });
    spyOn(Swal, 'fire').and.returnValue(Promise.resolve({} as SweetAlertResult));
  });

  describe('new user', () => {
    beforeEach(() => create({ role: 'ROLE_STANDARD_USER' }));

    it('requires name, username and password', async () => {
      await submit();

      expect(userServiceSpy.postUser).not.toHaveBeenCalled();
      expect(errorOf('userfullName')).toBe('Full Name is required.');
      expect(errorOf('userUsername')).toBe('Username is required.');
      expect(errorOf('userPassword')).toBe('Password is required.');
    });

    it('does not mention keeping the current password', () => {
      expect(el('.form-text')).toBeNull();
    });

    it('rejects a password shorter than 4 characters', async () => {
      await type('userPassword', 'abc');
      await submit();

      expect(errorOf('userPassword')).toBe('Password must have at least 4 characters.');
    });

    it('rejects a password longer than BCrypt supports (72 characters)', async () => {
      await type('userPassword', 'x'.repeat(73));
      await submit();

      expect(errorOf('userPassword')).toBe('Password must have at most 72 characters.');
    });

    it('creates the user when everything is valid', async () => {
      await type('userfullName', 'Jane Doe');
      await type('userUsername', 'jane');
      await type('userPassword', 'secret1');

      await submit();

      expect(userServiceSpy.postUser).toHaveBeenCalledTimes(1);
      expect(userServiceSpy.postUser.calls.mostRecent().args[0]).toEqual(
        jasmine.objectContaining({
          fullName: 'Jane Doe',
          username: 'jane',
          password: 'secret1',
          role: 'ROLE_STANDARD_USER',
        }),
      );
    });
  });

  describe('existing user', () => {
    beforeEach(() =>
      create({
        id: 7,
        fullName: 'Jane Doe',
        username: 'jane',
        password: '',
        role: 'ROLE_ADMIN',
      }),
    );

    it('explains that an empty password keeps the current one', () => {
      expect(el('.form-text').textContent).toContain('Leave blank to keep the current password.');
      expect(el('h3').textContent).toContain('Edit User');
    });

    it('can be saved without typing a new password', async () => {
      await submit();

      expect(errorOf('userPassword')).toBeUndefined();
      expect(userServiceSpy.postUser).not.toHaveBeenCalled();
      expect(userServiceSpy.updateUser).toHaveBeenCalledWith(
        7,
        jasmine.objectContaining({ username: 'jane' }),
      );
    });

    it('still validates a new password when one is typed', async () => {
      await type('userPassword', 'abc');
      await submit();

      expect(errorOf('userPassword')).toBe('Password must have at least 4 characters.');
      expect(userServiceSpy.updateUser).not.toHaveBeenCalled();
    });
  });
});
