import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { retry, timeout } from 'rxjs';
import { environment } from '../../../environments/environment';

export type ServerState = 'checking' | 'ready' | 'unreachable';

/** How long one attempt may take before it is cancelled and tried again. */
const ATTEMPT_TIMEOUT_MS = 10_000;
const RETRY_DELAY_MS = 3_000;
/** About three minutes in total, which covers a free-tier cold start with margin. */
const MAX_RETRIES = 20;

/**
 * Wakes the backend up. The free hosting plan puts the API to sleep after a while and the
 * first request can take a minute or two, so the login page pings /health in the background
 * while the person types, and shows the result.
 */
@Injectable({ providedIn: 'root' })
export class ServerStatusService {
  private http = inject(HttpClient);

  readonly state = signal<ServerState>('checking');
  private started = false;

  /** Starts the background check; calling it again does nothing. */
  start(): void {
    if (this.started) return;
    this.started = true;

    this.http
      .get(`${environment.SERVER}/health`, { responseType: 'text' })
      .pipe(timeout(ATTEMPT_TIMEOUT_MS), retry({ count: MAX_RETRIES, delay: RETRY_DELAY_MS }))
      .subscribe({
        next: () => this.state.set('ready'),
        error: () => this.state.set('unreachable'),
      });
  }

  /** Lets the check run again, for example after it gave up. */
  retry(): void {
    this.started = false;
    this.state.set('checking');
    this.start();
  }
}
