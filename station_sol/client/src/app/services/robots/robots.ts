import { Injectable, NgZone, OnDestroy } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, retry, tap } from 'rxjs/operators';
import { Robot } from '@app/models/robot.model';
import { webSocket, WebSocketSubject } from 'rxjs/webSocket';

@Injectable({ providedIn: 'root' })
export class RobotsService implements OnDestroy {
  private socket$: WebSocketSubject<Robot> | null = null;
  private readonly WS_URL = `ws://${window.location.hostname || 'localhost'}:8000/ws/robots`;
  robots: Robot[] = [];

  constructor() {
    console.log('[RobotsService] initialized');
  }

  /** Connect and return observable stream of robots */
  connect(): Observable<Robot> {
    if (!this.socket$ || this.socket$.closed) {
      console.log('[RobotsService] connecting to', this.WS_URL);
      this.socket$ = webSocket<Robot>({
        url: this.WS_URL,
        deserializer: e => JSON.parse(e.data),
      });
    }

    return this.socket$.pipe(
      tap({
        next: robot => {
          console.log('[RobotsService] Received robot:', robot);
          if (robot.robot_id === 'limo1') {
            this.robots[0] = robot;
          } else if (robot.robot_id === 'limo2') {
            this.robots[1] = robot;
          }
        },
        error: err => console.error('[RobotsService] WebSocket error:', err),
        complete: () => console.log('[RobotsService] WebSocket closed'),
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

