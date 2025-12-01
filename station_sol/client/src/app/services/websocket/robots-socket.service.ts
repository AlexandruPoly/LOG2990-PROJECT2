import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { WebSocketManagerService } from './websocket-manager.service';
import { WsRobotStatus, WsRobot } from 'types/websocket';

@Injectable({ providedIn: 'root' })
export class RobotsSocketService {
  constructor(private wsManager: WebSocketManagerService) {}

  connect(): Observable<WsRobotStatus> {
    return this.wsManager.connect<WsRobotStatus>('robots');
  }

  connectTest(): Observable<WsRobot> {
    return this.wsManager.connect<WsRobot>('robots_test');
  }
}
