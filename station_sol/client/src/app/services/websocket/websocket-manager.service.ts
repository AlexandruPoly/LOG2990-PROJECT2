// core/websocket/websocket-manager.service.ts
import { Injectable, OnDestroy } from '@angular/core';
import { webSocket, WebSocketSubject } from 'rxjs/webSocket';
import { retry } from 'rxjs';
import { Observable, tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class WebSocketManagerService implements OnDestroy {
  private sockets: { [key: string]: WebSocketSubject<any> } = {};

  private WS_BASE_URL = 'ws://localhost:8000/ws';

  connect<T>(path: string): Observable<T> {
    if (!this.sockets[path] || this.sockets[path].closed) {
      this.sockets[path] = webSocket<T>({
        url: `${this.WS_BASE_URL}/${path}`,
        deserializer: e => JSON.parse(e.data),
      });
    }
    return this.sockets[path].pipe(
      retry({ delay: 3000 }),
      tap({
        next: msg => console.log(`[WS ${path}] Received:`, msg),
        error: err => console.error(`[WS ${path}] Error:`, err),
        complete: () => console.log(`[WS ${path}] Closed`)
      })
    );
  }

  disconnect(path: string) {
    this.sockets[path]?.complete();
    delete this.sockets[path];
  }

  ngOnDestroy() {
    Object.keys(this.sockets).forEach(path => this.disconnect(path));
  }
}
