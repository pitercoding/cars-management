import {
  Component,
  EventEmitter,
  Input,
  Output,
  inject,
  ChangeDetectionStrategy,
} from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { MdbFormsModule } from 'mdb-angular-ui-kit/forms';
import Swal from 'sweetalert2';

import { Brand } from '../../../models/brand';
import { BrandService } from '../../../services/brand.service';
import { FieldError } from '../../../shared/forms/field-error';
import { focusFirstInvalid } from '../../../shared/forms/focus-first-invalid';
import { ValidationDirective } from '../../../shared/forms/validation.directive';

@Component({
  selector: 'app-brands-details',
  standalone: true,
  imports: [MdbFormsModule, FormsModule, FieldError, ValidationDirective],
  templateUrl: './brands-details.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './brands-details.scss',
})
export class BrandsDetails {
  @Input() brand: Brand = new Brand();
  @Output() return = new EventEmitter<void>();

  private brandService = inject(BrandService);

  saveBrand(form: NgForm): void {
    if (form.invalid) {
      focusFirstInvalid();
      return;
    }

    if (this.brand.id) {
      this.update();
    } else {
      this.create();
    }
  }

  private create(): void {
    this.brandService.postBrand(this.brand).subscribe({
      next: () => {
        Swal.fire('Saved successfully!', '', 'success');
        this.return.emit();
      },
      error: (err) => {
        const msg = err.error?.message || 'Failed to save this brand.';
        Swal.fire('Error', msg, 'error');
      },
    });
  }

  private update(): void {
    this.brandService.updateBrand(this.brand.id!, this.brand).subscribe({
      next: () => {
        Swal.fire('Successfully edited!', '', 'success');
        this.return.emit();
      },
      error: (err) => {
        const msg = err.error?.message || 'Failed to update this brand.';
        Swal.fire('Error', msg, 'error');
      },
    });
  }
}
