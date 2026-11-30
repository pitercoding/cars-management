import { AccessoryService } from '../../../services/accessory.service';
import {
  Component,
  EventEmitter,
  inject,
  Input,
  Output,
  ChangeDetectionStrategy,
} from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { MdbFormsModule } from 'mdb-angular-ui-kit/forms';
import { Accessory } from '../../../models/accessory';
import { FieldError } from '../../../shared/forms/field-error';
import { focusFirstInvalid } from '../../../shared/forms/focus-first-invalid';
import { ValidationDirective } from '../../../shared/forms/validation.directive';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-accessories-details',
  standalone: true,
  imports: [MdbFormsModule, FormsModule, FieldError, ValidationDirective],
  templateUrl: './accessories-details.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './accessories-details.scss',
})
export class AccessoriesDetails {
  @Input() accessory: Accessory = new Accessory();
  @Output() return = new EventEmitter<void>();

  private accessoryService = inject(AccessoryService);

  saveAccessory(form: NgForm): void {
    if (form.invalid) {
      focusFirstInvalid();
      return;
    }

    if (this.accessory.id) {
      this.update();
    } else {
      this.create();
    }
  }

  private create(): void {
    this.accessoryService.postAccessory(this.accessory).subscribe({
      next: () => {
        Swal.fire('Saved successfully!', '', 'success');
        this.return.emit();
      },
      error: (err) => {
        const msg = err.error?.message || 'Failed to save.';
        Swal.fire('Error', msg, 'error');
      },
    });
  }

  private update(): void {
    this.accessoryService.updateAccessory(this.accessory.id!, this.accessory).subscribe({
      next: () => {
        Swal.fire('Successfully edited!', '', 'success');
        this.return.emit();
      },
      error: (err) => {
        const msg = err.error?.message || 'Failed to update.';
        Swal.fire('Error', msg, 'error');
      },
    });
  }
}
