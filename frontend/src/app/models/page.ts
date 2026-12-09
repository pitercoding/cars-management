/** One page of a list, as returned by the backend (Spring's PagedModel). */
export interface Page<T> {
  content: T[];
  page: {
    size: number;
    /** Zero-based number of this page. */
    number: number;
    totalElements: number;
    totalPages: number;
  };
}
