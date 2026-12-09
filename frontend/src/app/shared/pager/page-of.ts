import { Page } from '../../models/page';

/** Wraps rows in the page format the backend returns; meant for building test data. */
export function pageOf<T>(
  content: T[],
  number = 0,
  totalPages = 1,
  totalElements = content.length,
): Page<T> {
  return { content, page: { size: 10, number, totalPages, totalElements } };
}
