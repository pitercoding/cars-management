import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { FieldError } from './field-error';
import { ValidationDirective } from './validation.directive';

@Component({
  imports: [FormsModule, FieldError, ValidationDirective],
  template: `
    <form #form="ngForm" novalidate>
      <input
        id="name"
        name="name"
        required
        maxlength="5"
        appValidation
        #nameCtrl="ngModel"
        [(ngModel)]="name"
      />
      <app-field-error for="name" label="Name" [control]="nameCtrl" />

      <input
        id="year"
        name="year"
        type="number"
        [min]="1900"
        [max]="2100"
        appValidation
        #yearCtrl="ngModel"
        [(ngModel)]="year"
      />
      <app-field-error for="year" label="Year" [control]="yearCtrl" />
    </form>
  `,
})
class HostComponent {
  name = '';
  year: number | null = null;
}

describe('FieldError and ValidationDirective', () => {
  let fixture: ComponentFixture<HostComponent>;

  const input = (id: string) => fixture.nativeElement.querySelector(`#${id}`) as HTMLInputElement;
  const message = (id: string) =>
    fixture.nativeElement.querySelector(`#${id}-error`) as HTMLElement | null;

  async function type(id: string, value: string) {
    input(id).value = value;
    input(id).dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  async function blur(id: string) {
    input(id).dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  beforeEach(async () => {
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('stays quiet until the field was touched', () => {
    expect(message('name')).toBeNull();
    expect(input('name').classList).not.toContain('is-invalid');
    expect(input('name').getAttribute('aria-invalid')).toBeNull();
  });

  it('reports a required field after it is touched and links it to the input', async () => {
    await blur('name');

    expect(message('name')?.textContent).toContain('Name is required.');
    expect(message('name')?.getAttribute('role')).toBe('alert');
    expect(input('name').classList).toContain('is-invalid');
    expect(input('name').getAttribute('aria-invalid')).toBe('true');
    expect(input('name').getAttribute('aria-describedby')).toBe('name-error');
  });

  it('clears the message once the value is valid', async () => {
    await blur('name');
    await type('name', 'ok');

    expect(message('name')).toBeNull();
    expect(input('name').classList).not.toContain('is-invalid');
    expect(input('name').getAttribute('aria-describedby')).toBeNull();
  });

  it('explains a value that is too long', async () => {
    await type('name', 'way too long');
    await blur('name');

    expect(message('name')?.textContent).toContain('Name must have at most 5 characters.');
  });

  it('explains a number outside its allowed range', async () => {
    await type('year', '1800');
    await blur('year');

    expect(message('year')?.textContent).toContain('Year must be 1900 or more.');

    await type('year', '3000');
    expect(message('year')?.textContent).toContain('Year must be 2100 or less.');
  });

  it('shows the errors of untouched fields after a submit attempt', async () => {
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(message('name')?.textContent).toContain('Name is required.');
    expect(message('year')).toBeNull(); // optional and empty: still valid
  });
});
