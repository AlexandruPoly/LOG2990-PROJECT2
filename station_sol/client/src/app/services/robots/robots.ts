import { Injectable, NgZone, OnDestroy } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, retry, tap } from 'rxjs/operators';
import { Robot } from '@app/models/robot.model';
import { WebSocketManagerService } from '@app/services/websocket/websocket-manager.service';

@Injectable({ providedIn: 'root' })
export class RobotsService implements OnDestroy {
  robots: Robot[] = [];

  constructor(private wsManager: WebSocketManagerService) {
    console.log('[RobotsService] initialized');
  }

  /** Connect and return observable stream of robots */
  connect(): Observable<Robot> {
    return this.wsManager.connect<Robot>('robots').pipe(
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
      })
    );
  }

  /** Optional method to close socket manually */
  disconnect(): void { /* handled by manager per-path */ }

  ngOnDestroy(): void {
    this.disconnect();
  }
}

