import { Injectable, OnDestroy } from '@angular/core';
import { webSocket, WebSocketSubject } from 'rxjs/webSocket';
import { Observable, retry, tap } from 'rxjs';
import { LogMessage } from '@app/models/log.model';

@Injectable({ providedIn: 'root' })
export class LogsService implements OnDestroy {
  private socket$: WebSocketSubject<LogMessage> | null = null;
  private readonly WS_URL = `ws://${window.location.hostname || 'localhost'}:8000/ws/logs`;

  constructor() {
    console.log('[LogsService] initialized');
  }

  /** Connect and return observable stream of logs */
  connect(): Observable<LogMessage> {
    if (!this.socket$ || this.socket$.closed) {
      console.log('[LogsService] connecting to', this.WS_URL);
      this.socket$ = webSocket<LogMessage>({
        url: this.WS_URL,
        deserializer: e => JSON.parse(e.data),
      });
    }

    return this.socket$.pipe(
      tap({
        next: msg => console.log('[LogsService] Received log:', msg),
        error: err => console.error('[LogsService] WebSocket error:', err),
        complete: () => console.log('[LogsService] WebSocket closed'),
      }),
      retry({ delay: 3000 }) // auto-reconnect every 3 s if connection drops
    );
  }

  /** Optional method to close socket manually */
  disconnect(): void {
    this.socket$?.complete();
    this.socket$ = null;
  }

  ngOnDestroy(): void {
    this.disconnect();
  }
}
