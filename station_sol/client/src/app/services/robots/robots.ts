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

  batteryPercent(robot: WsRobotStatus): number | null {
    if (robot.battery_voltage == null) return null;
    const pct = Math.max(
      0,
      Math.min(
        1,
        (robot.battery_voltage - this.BATTERY_MIN) / (this.BATTERY_MAX - this.BATTERY_MIN),
      ),
    );
    return pct;
  }

  checkBatteryAndTrigger(robot: WsRobotStatus) {
    const pct = this.batteryPercent(robot);
    if (pct == null) return;

    const id = robot.robot_id;

    // If already commanded and battery rose above RESET_PERCENT, allow re-trigger in future
    if (this.commandedReturn.has(id) && pct >= this.RESET_PERCENT) {
      this.commandedReturn.delete(id);
      console.log(
        `[RobotsService] Battery for ${id} recovered to ${Math.round(pct * 100)}%, clearing commanded flag`,
      );
      return;
    }

    if (pct <= this.TRIGGER_PERCENT && !this.commandedReturn.has(id)) {
      // Send HTTP request to server to return robot to base
      console.log(
        `[RobotsService] Battery for ${id} low (${Math.round(pct * 100)}%), requesting return-to-base`,
      );
      this.commandedReturn.add(id);
      this.robotApi.returnToBase({ robot_id: id }).subscribe({
        next: () => console.log(`[RobotsService] Return-to-base request succeeded for ${id}`),
        error: (err) =>
          console.error(`[RobotsService] Return-to-base request failed for ${id}:`, err),
      });
      alert(`Robot ${id} battery low (${Math.round(pct * 100)}%), returning to base.`);
    }
  }
}
