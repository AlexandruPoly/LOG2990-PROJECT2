import { Injectable, OnDestroy } from '@angular/core';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Robot } from '@app/models/robot.model';
import { WebSocketManagerService } from '@app/services/websocket/websocket-manager.service';

@Injectable({ providedIn: 'root' })
export class RobotsService implements OnDestroy {
  robots: Robot[] = [];

  constructor(private wsManager: WebSocketManagerService) {
    console.log('[RobotsService] initialized');
  }

  
  connect(): Observable<Robot> {
    return this.wsManager.connect<Robot>('robots').pipe(
      tap({
        next: (robot) => {
          if (robot.robot_id === 'limo1') {
            this.robots[0] = robot;
          } else if (robot.robot_id === 'limo2') {
            this.robots[1] = robot;
          }
        },
        error: (err) => console.error('[RobotsService] WebSocket error:', err),
        complete: () => console.log('[RobotsService] WebSocket closed'),
      }),
    );
  }

  
  disconnect(): void {
    
  }

  ngOnDestroy(): void {
    this.disconnect();
  }
}
