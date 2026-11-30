import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Status row for tables: shows a spinner while the data loads and a message
 * when there is nothing to list. Place it as the last row of the table body:
 *
 *   <tr appTableState [loading]="loading" [empty]="!list.length" [colspan]="4"
 *       emptyMessage="No brands registered yet."></tr>
 *
 * The row is hidden when there is nothing to report, so it never affects the
 * striping of the real rows above it.
 */
@Component({
  selector: 'tr[appTableState]',
  changeDetection: ChangeDetectionStrategy.Eager,
  host: { '[hidden]': '!loading() && !empty()' },
  template: `
    @if (loading()) {
      <td [attr.colspan]="colspan()" class="text-center text-muted py-4" role="status">
        <span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
        Loading...
      </td>
    } @else if (empty()) {
      <td [attr.colspan]="colspan()" class="text-center text-muted py-4">{{ emptyMessage() }}</td>
    }
  `,
})
export class TableState {
  readonly loading = input(false);
  readonly empty = input(false);
  readonly colspan = input.required<number>();
  readonly emptyMessage = input('No records found.');
}
