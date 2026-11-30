import { Directive, ElementRef, inject } from '@angular/core';
import { NgControl, NgForm } from '@angular/forms';

/**
 * Marks an input as invalid for sighted users (red border) and for assistive
 * technology (aria-invalid and aria-describedby pointing to the FieldError message)
 * once the field was touched or the form was submitted.
 */
@Directive({
  selector: '[ngModel][appValidation]',
  host: {
    '[class.is-invalid]': 'showError()',
    '[attr.aria-invalid]': 'showError() ? "true" : null',
    '[attr.aria-describedby]': 'showError() ? describedBy() : null',
  },
})
export class ValidationDirective {
  private readonly control = inject(NgControl, { self: true });
  private readonly form = inject(NgForm, { optional: true });
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);

  showError(): boolean {
    return !!this.control.invalid && (!!this.control.touched || !!this.form?.submitted);
  }

  describedBy(): string {
    return `${this.element.nativeElement.id}-error`;
  }
}
