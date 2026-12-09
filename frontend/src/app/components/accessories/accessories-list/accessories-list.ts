import { Component, inject, TemplateRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { MdbFormsModule } from 'mdb-angular-ui-kit/forms';
import { MdbModalModule, MdbModalRef, MdbModalService } from 'mdb-angular-ui-kit/modal';
import { MdbRippleModule } from 'mdb-angular-ui-kit/ripple';
import { MdbValidationModule } from 'mdb-angular-ui-kit/validation';
import { AccessoriesDetails } from '../accessories-details/accessories-details';
import { Accessory } from '../../../models/accessory';
import { AccessoryService } from '../../../services/accessory.service';
import Swal from 'sweetalert2';
import { PagedList } from '../../../shared/pager/paged-list';
import { Pager } from '../../../shared/pager/pager';
import { TableState } from '../../../shared/table-state/table-state';

@Component({
  selector: 'app-accessories-list',
  standalone: true,
  imports: [
    MdbRippleModule,
    MdbModalModule,
    TableState,
    Pager,
    MdbFormsModule,
    MdbValidationModule,
    AccessoriesDetails,
  ],
  templateUrl: './accessories-list.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './accessories-list.scss',
})
export class AccessoriesList {
  readonly paged = new PagedList<Accessory>(
    (page, size) => this.accessoryService.getAccessoriesPage(page, size),
    (err) => {
      Swal.fire('Error', err.error?.message || 'Failed to retrieve the accessory list', 'error');
    },
  );
  accessoryEdit!: Accessory;

  @ViewChild('modalAccessoriesList') modalAccessoriesList!: TemplateRef<unknown>;
  modalRef!: MdbModalRef<unknown>;

  private modalService = inject(MdbModalService);
  private accessoryService = inject(AccessoryService);

  constructor() {
    this.paged.load(0);
  }

  new(): void {
    this.accessoryEdit = new Accessory();
    this.modalRef = this.modalService.open(this.modalAccessoriesList);
  }

  edit(accessory: Accessory): void {
    this.accessoryEdit = { ...accessory };
    this.modalRef = this.modalService.open(this.modalAccessoriesList);
  }

  deleteById(accessory: Accessory): void {
    Swal.fire({
      title: 'Are you sure?',
      icon: 'warning',
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: 'Yes',
    }).then((result) => {
      if (result.isConfirmed) {
        this.accessoryService.deleteAccessory(accessory.id!).subscribe({
          next: () => {
            this.paged.reloadAfterRemoval();
            Swal.fire('Successfully deleted!', '', 'success');
          },
          error: (err) => {
            const msg = err.error?.message || 'Failed to delete accessory.';
            Swal.fire('Error', msg, 'error');
          },
        });
      }
    });
  }

  returnDetails(): void {
    this.paged.reload();
    this.modalRef.close();
  }
}
