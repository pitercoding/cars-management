import { Component, inject, TemplateRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { MdbFormsModule } from 'mdb-angular-ui-kit/forms';
import { MdbModalModule, MdbModalRef, MdbModalService } from 'mdb-angular-ui-kit/modal';
import { MdbRippleModule } from 'mdb-angular-ui-kit/ripple';
import { MdbValidationModule } from 'mdb-angular-ui-kit/validation';
import { UsersDetails } from '../users-details/users-details';
import { User } from '../../user';
import { UserService } from '../../services/user.service';
import Swal from 'sweetalert2';
import { PagedList } from '../../../shared/pager/paged-list';
import { Pager } from '../../../shared/pager/pager';
import { TableState } from '../../../shared/table-state/table-state';
import { LoginService } from '../../services/login.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-users-list',
  standalone: true,
  imports: [
    MdbRippleModule,
    MdbModalModule,
    TableState,
    Pager,
    MdbFormsModule,
    MdbValidationModule,
    UsersDetails,
  ],
  templateUrl: './users-list.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./users-list.scss'],
})
export class UsersList {
  readonly paged = new PagedList<User>(
    (page, size) => this.userService.getUsersPage(page, size),
    (err) => {
      Swal.fire('Error', err.error?.message || 'Failed to retrieve the user list.', 'error');
    },
  );
  userEdit!: User;

  @ViewChild('modalUsersList') modalUsersList!: TemplateRef<unknown>;
  modalRef!: MdbModalRef<unknown>;

  private modalService = inject(MdbModalService);
  private userService = inject(UserService);
  private loginService = inject(LoginService);
  private router = inject(Router);

  constructor() {
    if (!this.loginService.hasRole('ROLE_ADMIN')) {
      Swal.fire('Access Denied', 'You do not have permission to access this page.', 'warning').then(
        () => this.router.navigate(['/admin/cars']),
      );
      return;
    }

    this.paged.load(0);
  }

  new(): void {
    this.userEdit = new User();
    this.userEdit.role = 'ROLE_STANDARD_USER';
    this.modalRef = this.modalService.open(this.modalUsersList);
  }

  edit(user: User): void {
    this.userEdit = { ...user };
    this.modalRef = this.modalService.open(this.modalUsersList);
  }

  deleteById(user: User): void {
    Swal.fire({
      title: 'Are you sure?',
      icon: 'warning',
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: 'Yes',
    }).then((result) => {
      if (result.isConfirmed) {
        this.userService.deleteUser(user.id!).subscribe({
          next: () => {
            this.paged.reloadAfterRemoval();
            Swal.fire('Successfully deleted!', '', 'success');
          },
          error: (err) => {
            const msg = err.error?.message || 'Failed to delete this user.';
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
