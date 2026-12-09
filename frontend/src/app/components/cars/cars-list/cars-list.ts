import { Component, inject, TemplateRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';

import Swal from 'sweetalert2';
import { PagedList } from '../../../shared/pager/paged-list';
import { Pager } from '../../../shared/pager/pager';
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
    Pager,
    MdbFormsModule,
    MdbValidationModule,
    CarsDetails,
  ],
  templateUrl: './cars-list.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./cars-list.scss'],
})
export class CarsList {
  readonly paged = new PagedList<Car>(
    (page, size) => this.carService.getCarsPage(page, size),
    (err) => {
      Swal.fire('Error', err.error?.message || 'Failed to retrieve the car list.', 'error');
    },
  );
  carEdit: Car = new Car();
  expandedCarId: number | null = null;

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
    this.expandedCarId = null;
    this.paged.load(page);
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
      this.loadPage(this.paged.page);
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
        this.expandedCarId = null;
        this.paged.reloadAfterRemoval();
        Swal.fire('Deleted!', 'Car deleted successfully.', 'success');
      },
      error: (err) => {
        const msg = err.error?.message || 'This car cannot be deleted because it has related data.';
        Swal.fire('Deletion blocked', msg, 'error');
      },
    });
  }
}
