import { Injectable, OnDestroy, signal, computed } from '@angular/core';
import { Observable, Subscription } from 'rxjs';
import { tap } from 'rxjs/operators';
import { RobotsSocketService } from '@app/services/websocket/robots-socket.service';
import { WsRobot } from 'types/websocket';
import { Requests } from '@app/services/requests/requests.service';
import { RobotApiService } from '@app/services/api/robot-api.service';

@Injectable({ providedIn: 'root' })
export class RobotsService implements OnDestroy {
  private robotsMap = signal<Map<string, WsRobot>>(new Map());

  readonly robots = computed(() => Array.from(this.robotsMap().values()));

  private wsSubscription?: Subscription;

  constructor(private robotsSocket: RobotsSocketService) {
    console.log('[RobotsService] Initialized');
  }

  connect(): Observable<WsRobot> {
    if (this.wsSubscription) {
      return this.robotsSocket.connect();
    }

    const stream$ = this.robotsSocket.connect().pipe(
      tap({
        next: (robot) => this.handleRobotUpdate(robot),
        error: (err) => console.error('[RobotsService] WebSocket error:', err),
        complete: () => console.log('[RobotsService] WebSocket closed'),
      }),
    );

    this.wsSubscription = stream$.subscribe();

    return stream$;
  }

  private handleRobotUpdate(robot: WsRobot): void {
    if (!robot || !robot.robot_id) return;

    this.robotsMap.update((currentMap) => {
      const newMap = new Map(currentMap);
      newMap.set(robot.robot_id, robot);
      return newMap;
    });
  }

  getRobotById(id: string) {
    return computed(() => this.robotsMap().get(id));
  }

  disconnect(): void {
    if (this.wsSubscription) {
      this.wsSubscription.unsubscribe();
      this.wsSubscription = undefined;
    }
  }

  ngOnDestroy(): void {
    this.disconnect();
  }

  batteryPercent(robot: WsRobot): number | null {
    return robot.battery_level;
  }
}
