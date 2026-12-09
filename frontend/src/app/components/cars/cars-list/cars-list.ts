import { Component, inject, TemplateRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';

import Swal from 'sweetalert2';
import { TableState } from '../../../shared/table-state/table-state';

import { MdbModalModule, MdbModalRef, MdbModalService } from 'mdb-angular-ui-kit/modal';
import { MdbRippleModule } from 'mdb-angular-ui-kit/ripple';
import { MdbFormsModule } from 'mdb-angular-ui-kit/forms';
import { MdbValidationModule } from 'mdb-angular-ui-kit/validation';

import { CarsDetails } from '../cars-details/cars-details';
import { Car } from '../../../models/car';
import { CarService } from '../../../services/car.service';

@Component({
  selector: 'app-cars-list',
  standalone: true,
  imports: [
    MdbRippleModule,
    MdbModalModule,
    TableState,
    MdbFormsModule,
    MdbValidationModule,
    CarsDetails,
  ],
  templateUrl: './cars-list.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./cars-list.scss'],
})
export class CarsList {
  list: Car[] = [];
  loading = true;
  carEdit: Car = new Car();
  expandedCarId: number | null = null;

  // Pagination: the backend sends one page at a time (zero-based page number).
  readonly pageSize = 10;
  page = 0;
  totalPages = 0;
  totalElements = 0;

  @ViewChild('modalCarsList') modalCarsList!: TemplateRef<unknown>;
  modalRef!: MdbModalRef<unknown>;

  private modalService = inject(MdbModalService);
  private carService = inject(CarService);

  constructor() {
    this.loadPage(0);
  }

  // ======================
  // LOAD
  // ======================
  loadPage(page: number): void {
    this.loading = true;
    this.list = [];
    this.expandedCarId = null;
    this.carService.getCarsPage(page, this.pageSize).subscribe({
      next: (result) => {
        const { number, totalPages, totalElements } = result.page;
        // The page can vanish when cars were deleted meanwhile: show the last one instead.
        if (!result.content.length && number > 0 && totalPages > 0) {
          this.loadPage(totalPages - 1);
          return;
        }
        this.list = result.content;
        this.page = number;
        this.totalPages = totalPages;
        this.totalElements = totalElements;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        const msg = err.error?.message || 'Failed to retrieve the car list.';
        Swal.fire('Error', msg, 'error');
      },
    });
  }

  previousPage(): void {
    if (this.page > 0 && !this.loading) {
      this.loadPage(this.page - 1);
    }
  }

  nextPage(): void {
    if (this.page < this.totalPages - 1 && !this.loading) {
      this.loadPage(this.page + 1);
    }
  }

  // ======================
  // CREATE / EDIT
  // ======================
  new(): void {
    this.carEdit = new Car({
      name: '',
      model: '',
      manufactureYear: new Date().getFullYear(),
      brand: undefined,
    });

    setTimeout(() => {
      this.modalRef = this.modalService.open(this.modalCarsList, {
        modalClass: 'modal-lg',
      });
    });
  }

  edit(car: Car): void {
    this.carEdit = new Car({ ...car });

    setTimeout(() => {
      this.modalRef = this.modalService.open(this.modalCarsList, {
        modalClass: 'modal-lg',
      });
    });
  }

  returnDetails(car: Car | undefined): void {
    if (car) {
      this.loadPage(this.page);
    }
    this.modalRef.close();
  }

  // ======================
  // DETAILS (ACCORDION)
  // ======================
  toggleDetails(car: Car): void {
    this.expandedCarId = this.expandedCarId === car.id ? null : (car.id ?? null);
  }

  // ======================
  // DELETE (PROFESSIONAL)
  // ======================
  confirmDelete(car: Car): void {
    const hasOwner = !!car.owner;
    const hasAccessories = !!car.accessories?.length;

    let message = 'Are you sure you want to delete this car?';

    if (hasOwner || hasAccessories) {
      message =
        'This car has related data.\n\n' +
        'To delete it, you must first remove:\n' +
        (hasOwner ? '- Owner\n' : '') +
        (hasAccessories ? '- Accessories\n' : '');
    }

    Swal.fire({
      title: 'Confirm deletion',
      text: message,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel',
      didOpen: () => {
        const confirmButton = Swal.getConfirmButton();

        if (hasOwner || hasAccessories) {
          confirmButton?.setAttribute('disabled', 'true');
          confirmButton?.classList.add('swal2-disabled');
        }
      },
    }).then((result) => {
      if (result.isConfirmed) {
        this.deleteCar(car);
      }
    });
  }

  private deleteCar(car: Car): void {
    if (!car.id) return;

    this.carService.deleteCar(car.id).subscribe({
      next: () => {
        // Reload so the page fills up again; if it was the last car of the last page, step back.
        const onlyOneLeft = this.list.length === 1 && this.page > 0;
        this.loadPage(onlyOneLeft ? this.page - 1 : this.page);
        Swal.fire('Deleted!', 'Car deleted successfully.', 'success');
      },
      error: (err) => {
        const msg = err.error?.message || 'This car cannot be deleted because it has related data.';
        Swal.fire('Deletion blocked', msg, 'error');
      },
    });
  }
}
