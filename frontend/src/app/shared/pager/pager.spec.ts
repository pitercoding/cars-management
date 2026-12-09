import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Observable, of, Subject, throwError } from 'rxjs';
import { Page } from '../../models/page';
import { PagedList } from './paged-list';
import { Pager } from './pager';
import { pageOf } from './page-of';

describe('PagedList', () => {
  let fetch: jasmine.Spy<(page: number, size: number) => Observable<Page<string>>>;
  let onError: jasmine.Spy;
  let list: PagedList<string>;

  beforeEach(() => {
    fetch = jasmine
      .createSpy('fetch')
      .and.callFake((page: number) => of(pageOf(['a'], page, 3, 21)));
    onError = jasmine.createSpy('onError');
    list = new PagedList<string>(fetch, onError);
  });

  it('starts in the loading state and asks for pages of ten', () => {
    expect(list.loading).toBeTrue();
    list.load(0);

    expect(fetch).toHaveBeenCalledOnceWith(0, 10);
    expect(list.loading).toBeFalse();
    expect(list.items).toEqual(['a']);
    expect(list.totalPages).toBe(3);
    expect(list.totalElements).toBe(21);
  });

  it('empties the rows while a page is loading', () => {
    fetch.and.returnValue(new Subject<Page<string>>());
    list.items = ['old'];

    list.load(1);

    expect(list.loading).toBeTrue();
    expect(list.items).toEqual([]);
  });

  it('moves with next and previous, and stops at both ends', () => {
    list.load(0);
    list.previous();
    expect(fetch).toHaveBeenCalledTimes(1);

    list.next();
    expect(fetch.calls.mostRecent().args).toEqual([1, 10]);
    list.next();
    expect(fetch.calls.mostRecent().args).toEqual([2, 10]);
    list.next();
    expect(fetch).toHaveBeenCalledTimes(3);

    list.previous();
    expect(fetch.calls.mostRecent().args).toEqual([1, 10]);
  });

  it('ignores next and previous while a page is loading', () => {
    list.load(0);
    fetch.and.returnValue(new Subject<Page<string>>());
    list.next();
    fetch.calls.reset();

    list.next();
    list.previous();

    expect(fetch).not.toHaveBeenCalled();
  });

  it('shows the last page when the requested one no longer exists', () => {
    fetch.and.callFake((page: number) =>
      of(page === 5 ? pageOf<string>([], 5, 2, 20) : pageOf(['a'], page, 2, 20)),
    );

    list.load(5);

    expect(fetch.calls.mostRecent().args).toEqual([1, 10]);
    expect(list.page).toBe(1);
  });

  it('reloads the same page, or steps back when the only row of the last page was removed', () => {
    list.load(2);
    fetch.calls.reset();

    list.reload();
    expect(fetch.calls.mostRecent().args).toEqual([2, 10]);

    list.reloadAfterRemoval();
    expect(fetch.calls.mostRecent().args).toEqual([1, 10]);

    list.items = ['a', 'b'];
    list.page = 1;
    list.reloadAfterRemoval();
    expect(fetch.calls.mostRecent().args).toEqual([1, 10]);
  });

  it('stops loading and reports the error', () => {
    const error = { error: { message: 'Server is down' } };
    fetch.and.returnValue(throwError(() => error));

    list.load(0);

    expect(list.loading).toBeFalse();
    expect(onError).toHaveBeenCalledWith(error);
  });
});

@Component({
  imports: [Pager],
  template: `<app-pager [list]="paged" singular="car" plural="cars" label="Cars pages" />`,
})
class Host {
  paged = new PagedList<string>(
    () => of(pageOf<string>([])),
    () => undefined,
  );
}

describe('Pager', () => {
  function create(totalElements: number, totalPages: number, page = 0) {
    const fixture = TestBed.createComponent(Host);
    Object.assign(fixture.componentInstance.paged, {
      loading: false,
      totalElements,
      totalPages,
      page,
    });
    fixture.detectChanges();
    return fixture;
  }

  it('shows nothing when there are no rows', () => {
    const fixture = create(0, 0);
    expect((fixture.nativeElement as HTMLElement).textContent?.trim()).toBe('');
  });

  it('shows only the total, without buttons, when everything fits in one page', () => {
    const fixture = create(1, 1);
    const el = fixture.nativeElement as HTMLElement;

    expect(el.textContent).toContain('1 car');
    expect(el.textContent).not.toContain('Page 1 of');
    expect(el.querySelector('nav')).toBeNull();
  });

  it('shows the total, the page and the labelled navigation when there are several pages', () => {
    const fixture = create(25, 3, 1);
    const el = fixture.nativeElement as HTMLElement;

    expect(el.textContent).toContain('25 cars');
    expect(el.textContent).toContain('Page 2 of 3');
    expect(el.querySelector('nav')?.getAttribute('aria-label')).toBe('Cars pages');
  });
});
