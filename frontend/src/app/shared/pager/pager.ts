import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MdbRippleModule } from 'mdb-angular-ui-kit/ripple';
import { PagedList } from './paged-list';

/** The "N items - Page X of Y" line with the Previous/Next buttons, shared by every list. */
@Component({
  selector: 'app-pager',
  standalone: true,
  imports: [MdbRippleModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    @let paged = list();
    @if (paged.totalElements > 0) {
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3">
        <span class="text-muted small" role="status">
          {{ paged.totalElements }} {{ paged.totalElements === 1 ? singular() : plural() }}
          @if (paged.totalPages > 1) {
            &middot; Page {{ paged.page + 1 }} of {{ paged.totalPages }}
          }
        </span>
        @if (paged.totalPages > 1) {
          <nav [attr.aria-label]="label()">
            <button
              type="button"
              class="btn btn-outline-primary btn-sm me-2"
              mdRipple
              [disabled]="paged.page === 0 || paged.loading"
              (click)="paged.previous()"
            >
              Previous
            </button>
            <button
              type="button"
              class="btn btn-outline-primary btn-sm"
              mdRipple
              [disabled]="paged.page >= paged.totalPages - 1 || paged.loading"
              (click)="paged.next()"
            >
              Next
            </button>
          </nav>
        }
      </div>
    }
  `,
})
export class Pager {
  readonly list = input.required<PagedList<unknown>>();
  /** What the rows are called, e.g. "car" / "cars". */
  readonly singular = input.required<string>();
  readonly plural = input.required<string>();
  /** Accessible name of the navigation, e.g. "Cars pages". */
  readonly label = input.required<string>();
}
