import { Injectable, OnDestroy } from '@angular/core';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { WsRobotStatus } from 'types/websocket';
import { WebSocketManagerService } from '@app/services/websocket/websocket-manager.service';
import { Requests } from '@app/services/requests/requests.service';
import { RobotApiService } from '@app/services/api/robot-api.service';

@Injectable({ providedIn: 'root' })
export class RobotsService implements OnDestroy {
  robots: WsRobotStatus[] = [];
  // Track robots we've already commanded to return (to avoid spamming)
  private commandedReturn = new Set<string>();

  // Battery thresholds (volts) used elsewhere in the UI: min=20V, max=24V
  // We'll use percentage computed from these values. Send command when <= 30%.
  private readonly BATTERY_MIN = 20;
  private readonly BATTERY_MAX = 24;
  private readonly TRIGGER_PERCENT = 0.3; // 30%
  private readonly RESET_PERCENT = 0.35; // 35% — hysteresis to allow re-trigger when charged

  constructor(
    private wsManager: WebSocketManagerService,
    private requests: Requests,
    private robotApi: RobotApiService,
  ) {
    console.log('[RobotsService] initialized');
  }

  connect(): Observable<WsRobotStatus> {
    return this.wsManager.connect<WsRobotStatus>('robots').pipe(
      tap({
        next: (robot) => {
          if (robot.robot_id === 'limo1') {
            this.robots[0] = robot;
          } else if (robot.robot_id === 'limo2') {
            this.robots[1] = robot;
          }
          // Check battery and trigger return-to-base when below threshold
          this.checkBatteryAndTrigger(robot);
        },
        error: (err) => console.error('[RobotsService] WebSocket error:', err),
        complete: () => console.log('[RobotsService] WebSocket closed'),
      }),
    );
  }

  disconnect(): void {}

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
