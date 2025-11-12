
import { Injectable, OnDestroy } from '@angular/core';
import { Observable } from 'rxjs';
import { retry, tap } from 'rxjs/operators';
import { webSocket, WebSocketSubject } from 'rxjs/webSocket';

@Injectable({ providedIn: 'root' })
export class WebSocketManagerService implements OnDestroy {
  private sockets: Record<string, WebSocketSubject<unknown>> = {};

  private readonly WS_BASE_URL: string;

  constructor() {
    this.WS_BASE_URL = this.computeBaseUrl();
  }

  private computeBaseUrl(): string {
    const isHttps = window.location.protocol === 'https:';
    const proto = isHttps ? 'wss' : 'ws';
    const host = window.location.hostname || 'localhost';

    
    const port = '8000';

    return `${proto}://${host}:${port}/ws`;
  }

  connect<T>(path: string): Observable<T> {
    if (!this.sockets[path] || this.sockets[path].closed) {
      const clean = path.replace(/^\/+/, '');
      const url = `${this.WS_BASE_URL}/${clean}`.replace(/(?<!:)\/+/g, '/');
      this.sockets[path] = webSocket<T>({
        url,
  deserializer: (e) => this.parseMessage<T>(e.data),
      }) as WebSocketSubject<unknown>;
    }

    const socket = this.sockets[path] as WebSocketSubject<T>;

    return socket.pipe(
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

  
  
  private parseMessage<T>(data: string): T {
    try {
      return JSON.parse(data) as T;
    } catch {
      
      return data as unknown as T;
    }
  }

  ngOnDestroy() {
    Object.keys(this.sockets).forEach((path) => this.disconnect(path));
  }
}
