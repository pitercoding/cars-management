import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Owner } from '../models/owner';
import { Observable } from 'rxjs';
import { Page } from '../models/page';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class OwnerService {
  private http = inject(HttpClient);
  private apiUrl = environment.SERVER + '/api/owners';

  getAllOwners(): Observable<Owner[]> {
    return this.http.get<Owner[]>(`${this.apiUrl}`);
  }

  /** One page, ordered by id. The backend limits the page size to 100. */
  getOwnersPage(page: number, size: number): Observable<Page<Owner>> {
    return this.http.get<Page<Owner>>(this.apiUrl, { params: { page, size } });
  }

  getOwnerById(id: number): Observable<Owner> {
    return this.http.get<Owner>(`${this.apiUrl}/${id}`);
  }

  getAvailableOwners(): Observable<Owner[]> {
    return this.http.get<Owner[]>(`${this.apiUrl}/available`);
  }

  postOwner(owner: Owner): Observable<Owner> {
    return this.http.post<Owner>(`${this.apiUrl}`, owner);
  }

  updateOwner(id: number, owner: Owner): Observable<Owner> {
    return this.http.put<Owner>(`${this.apiUrl}/${id}`, owner);
  }

  deleteOwner(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
