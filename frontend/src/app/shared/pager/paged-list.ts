import { Observable } from 'rxjs';
import { Page } from '../../models/page';

type PageFetcher<T> = (page: number, size: number) => Observable<Page<T>>;

/**
 * The state of a list that the backend serves one page at a time: the rows of the current
 * page, the loading flag and the page numbers (zero-based). Every list screen uses it, so
 * they all page, reload and fail the same way.
 */
export class PagedList<T> {
  readonly pageSize = 10;

  items: T[] = [];
  loading = true;
  page = 0;
  totalPages = 0;
  totalElements = 0;

  constructor(
    private readonly fetchPage: PageFetcher<T>,
    private readonly onError: (err: { error?: { message?: string } }) => void,
  ) {}

  load(page: number): void {
    this.loading = true;
    this.items = [];
    this.fetchPage(page, this.pageSize).subscribe({
      next: (result) => {
        const { number, totalPages, totalElements } = result.page;
        // The page can vanish when records were deleted meanwhile: show the last one instead.
        if (!result.content.length && number > 0 && totalPages > 0) {
          this.load(totalPages - 1);
          return;
        }
        this.items = result.content;
        this.page = number;
        this.totalPages = totalPages;
        this.totalElements = totalElements;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.onError(err);
      },
    });
  }

  reload(): void {
    this.load(this.page);
  }

  /** Reloads after a deletion; if it removed the only row of the last page, steps back one page. */
  reloadAfterRemoval(): void {
    this.load(this.items.length === 1 && this.page > 0 ? this.page - 1 : this.page);
  }

  previous(): void {
    if (this.page > 0 && !this.loading) {
      this.load(this.page - 1);
    }
  }

  next(): void {
    if (this.page < this.totalPages - 1 && !this.loading) {
      this.load(this.page + 1);
    }
  }
}
