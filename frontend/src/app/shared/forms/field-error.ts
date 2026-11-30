import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { NgForm, NgModel } from '@angular/forms';

/**
 * Validation message for one field of a template-driven form. It appears once the
 * field has been touched or the form was submitted, and it is announced to screen
 * readers (role="alert"). The `for` value must be the id of the input, so the input
 * can point to this message through aria-describedby (see ValidationDirective).
 *
 *   <app-field-error for="brandName" label="Name" [control]="name" />
 */
@Component({
  selector: 'app-field-error',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    @if (message(); as text) {
      <div class="text-danger small mt-1" role="alert" [id]="for() + '-error'">{{ text }}</div>
    }
  `,
})
export class FieldError {
  readonly control = input.required<NgModel>();
  readonly label = input.required<string>();
  readonly for = input.required<string>();

  private readonly form = inject(NgForm, { optional: true });

  message(): string | null {
    const control = this.control();
    if (!control.invalid || !(control.touched || this.form?.submitted)) {
      return null;
    }

    const label = this.label();
    const errors = control.errors ?? {};

    if (errors['required']) return `${label} is required.`;
    if (errors['maxlength']) {
      return `${label} must have at most ${errors['maxlength'].requiredLength} characters.`;
    }
    if (errors['minlength']) {
      return `${label} must have at least ${errors['minlength'].requiredLength} characters.`;
    }
    if (errors['min']) return `${label} must be ${errors['min'].min} or more.`;
    if (errors['max']) return `${label} must be ${errors['max'].max} or less.`;
    return `${label} is invalid.`;
  }
}
