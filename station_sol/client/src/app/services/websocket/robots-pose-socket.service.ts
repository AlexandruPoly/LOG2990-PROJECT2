import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { WebSocketManagerService } from './websocket-manager.service';
import { WsRobotPose } from 'types/websocket';

@Injectable({ providedIn: 'root' })
export class RobotsPoseSocketService {
  constructor(private wsManager: WebSocketManagerService) {}

  connect(): Observable<WsRobotPose> {
    return this.wsManager.connect<WsRobotPose>('robots_pose');
  }
}
