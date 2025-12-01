import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { WebSocketManagerService } from './websocket-manager.service';
import { WsRobot } from 'types/websocket';

@Injectable({ providedIn: 'root' })
export class RobotsSocketService {
  constructor(private wsManager: WebSocketManagerService) { }

  connect(): Observable<WsRobot> {
    return this.wsManager.connect<WsRobot>('robots_test');
  }
}
