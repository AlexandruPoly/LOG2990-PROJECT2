// core/websocket/websocket-manager.service.ts
import { Injectable, OnDestroy } from '@angular/core';
import { webSocket, WebSocketSubject } from 'rxjs/webSocket';
import { retry } from 'rxjs';
import { Observable, tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class WebSocketManagerService implements OnDestroy {
  private sockets: { [key: string]: WebSocketSubject<any> } = {};

  private readonly WS_BASE_URL: string;

  constructor() {
    this.WS_BASE_URL = this.computeBaseUrl();
  }

  private computeBaseUrl(): string {
    const isHttps = window.location.protocol === 'https:';
    const proto = isHttps ? 'wss' : 'ws';
    const host = window.location.hostname || 'localhost';

    // Both server_labo (host mode) and server_sim use port 8000
    const port = '8000';

    return `${proto}://${host}:${port}/ws`;
  }

  connect<T>(path: string): Observable<T> {
    if (!this.sockets[path] || this.sockets[path].closed) {
      const clean = path.replace(/^\/+/, '');
      const url = `${this.WS_BASE_URL}/${clean}`.replace(/(?<!:)\/+/g, '/');
      this.sockets[path] = webSocket<T>({
        url,
        deserializer: (e) => {
          try {
            return JSON.parse(e.data);
          } catch {
            return e.data;
          }
        },
      });
    }
    return this.sockets[path].pipe(
      retry({ delay: 3000 }),
      tap({
        next: () => {},
        error: (err) => console.error(`[WS ${path}] Error:`, err),
        complete: () => console.log(`[WS ${path}] Closed`),
      }),
    );
  }

  disconnect(path: string) {
    this.sockets[path]?.complete();
    delete this.sockets[path];
  }

  ngOnDestroy() {
    Object.keys(this.sockets).forEach((path) => this.disconnect(path));
  }
}
