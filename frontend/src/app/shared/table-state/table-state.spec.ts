import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TableState } from './table-state';

@Component({
  imports: [TableState],
  template: `
    <table>
      <tbody>
        <tr
          appTableState
          [loading]="loading"
          [empty]="empty"
          [colspan]="4"
          emptyMessage="Nothing here yet."
        ></tr>
      </tbody>
    </table>
  `,
})
class HostComponent {
  loading = false;
  empty = false;
}

describe('TableState', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;

  const row = () => fixture.nativeElement.querySelector('tr') as HTMLTableRowElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
  });

  it('shows a loading status that spans the whole table while loading', () => {
    host.loading = true;
    fixture.detectChanges();

    const cell = row().querySelector('td')!;
    expect(row().hidden).toBeFalse();
    expect(cell.textContent).toContain('Loading...');
    expect(cell.getAttribute('role')).toBe('status');
    expect(cell.getAttribute('colspan')).toBe('4');
  });

  it('shows the empty message when there is nothing to list', () => {
    host.empty = true;
    fixture.detectChanges();

    expect(row().hidden).toBeFalse();
    expect(row().textContent).toContain('Nothing here yet.');
  });

  it('prefers the loading status over the empty message', () => {
    host.loading = true;
    host.empty = true;
    fixture.detectChanges();

    expect(row().textContent).toContain('Loading...');
    expect(row().textContent).not.toContain('Nothing here yet.');
  });

  it('hides the row when there is data, so it never affects the striping', () => {
    fixture.detectChanges();

    expect(row().hidden).toBeTrue();
    expect(row().querySelector('td')).toBeNull();
  });
});
