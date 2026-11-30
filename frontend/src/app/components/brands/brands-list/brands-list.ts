import { Component, inject, TemplateRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';

import Swal from 'sweetalert2';
import { TableState } from '../../../shared/table-state/table-state';

import { MdbModalModule, MdbModalRef, MdbModalService } from 'mdb-angular-ui-kit/modal';
import { MdbRippleModule } from 'mdb-angular-ui-kit/ripple';
import { MdbFormsModule } from 'mdb-angular-ui-kit/forms';
import { MdbValidationModule } from 'mdb-angular-ui-kit/validation';

import { BrandsDetails } from '../brands-details/brands-details';
import { Brand } from '../../../models/brand';
import { BrandService } from '../../../services/brand.service';

@Component({
  selector: 'app-brands-list',
  standalone: true,
  imports: [
    MdbRippleModule,
    MdbModalModule,
    TableState,
    MdbFormsModule,
    MdbValidationModule,
    BrandsDetails,
  ],
  templateUrl: './brands-list.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './brands-list.scss',
})
export class BrandsList {
  list: Brand[] = [];
  loading = true;
  brandEdit!: Brand;

  @ViewChild('modalBrandsList') modalBrandsList!: TemplateRef<unknown>;
  modalRef!: MdbModalRef<unknown>;

  private modalService = inject(MdbModalService);
  private brandService = inject(BrandService);

  constructor() {
    this.getAllBrands();
  }

  getAllBrands(): void {
    this.loading = true;
    this.brandService.getAllBrands().subscribe({
      next: (brands) => {
        this.list = brands;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        const msg = err.error?.message || 'Failed to retrieve the brand list.';
        Swal.fire('Error', msg, 'error');
      },
    });
  }

  new(): void {
    this.brandEdit = new Brand();
    this.modalRef = this.modalService.open(this.modalBrandsList);
  }

  edit(brand: Brand): void {
    this.brandEdit = { ...brand };
    this.modalRef = this.modalService.open(this.modalBrandsList);
  }

  deleteById(brand: Brand): void {
    Swal.fire({
      title: 'Are you sure?',
      icon: 'warning',
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: 'Yes',
    }).then((result) => {
      if (result.isConfirmed) {
        this.brandService.deleteBrand(brand.id!).subscribe({
          next: () => {
            this.list = this.list.filter((b) => b.id !== brand.id);
            Swal.fire('Successfully deleted!', '', 'success');
          },
          error: (err) => {
            const msg = err.error?.message || 'Failed to delete this brand.';
            Swal.fire('Error', msg, 'error');
          },
        });
      }
    });
  }

  returnDetails(): void {
    this.getAllBrands();
    this.modalRef.close();
  }
}
