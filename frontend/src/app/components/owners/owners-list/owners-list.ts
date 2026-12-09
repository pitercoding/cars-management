import { CommonModule } from '@angular/common';
import { Component, inject, TemplateRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { MdbFormsModule } from 'mdb-angular-ui-kit/forms';
import { MdbModalModule, MdbModalRef, MdbModalService } from 'mdb-angular-ui-kit/modal';
import { MdbRippleModule } from 'mdb-angular-ui-kit/ripple';
import { MdbValidationModule } from 'mdb-angular-ui-kit/validation';
import { OwnersDetails } from '../owners-details/owners-details';
import { Owner } from '../../../models/owner';
import { OwnerService } from '../../../services/owner.service';
import Swal from 'sweetalert2';
import { PagedList } from '../../../shared/pager/paged-list';
import { Pager } from '../../../shared/pager/pager';
import { TableState } from '../../../shared/table-state/table-state';

@Component({
  selector: 'app-owners-list',
  standalone: true,
  imports: [
    CommonModule,
    MdbRippleModule,
    MdbModalModule,
    TableState,
    Pager,
    MdbFormsModule,
    MdbValidationModule,
    OwnersDetails,
  ],
  templateUrl: './owners-list.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './owners-list.scss',
})
export class OwnersList {
  readonly paged = new PagedList<Owner>(
    (page, size) => this.ownerService.getOwnersPage(page, size),
    () => {
      Swal.fire('Failed to retrieve the owner list.', '', 'error');
    },
  );
  ownerEdit!: Owner;

  @ViewChild('modalOwnersList') modalOwnersList!: TemplateRef<unknown>;
  modalRef!: MdbModalRef<unknown>;

  private modalService = inject(MdbModalService);
  private ownerService = inject(OwnerService);

  constructor() {
    this.paged.load(0);
  }

  new(): void {
    this.ownerEdit = new Owner();
    this.modalRef = this.modalService.open(this.modalOwnersList);
  }

  edit(owner: Owner): void {
    this.ownerEdit = { ...owner };
    this.modalRef = this.modalService.open(this.modalOwnersList);
  }

  deleteById(owner: Owner): void {
    Swal.fire({
      title: 'Are you sure?',
      icon: 'warning',
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: 'Yes',
    }).then((result) => {
      if (result.isConfirmed) {
        this.ownerService.deleteOwner(owner.id!).subscribe({
          next: () => {
            this.paged.reloadAfterRemoval();
            Swal.fire('Successfully deleted!', '', 'success');
          },
          error: () => Swal.fire('Failed to delete this owner.', '', 'error'),
        });
      }
    });
  }

  returnDetails(): void {
    this.paged.reload();
    this.modalRef.close();
  }
}
