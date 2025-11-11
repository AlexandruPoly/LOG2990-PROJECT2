import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { WebSocketManagerService } from './websocket-manager.service';
import { Robot } from '@app/models/robot.model';

@Injectable({ providedIn: 'root' })
export class RobotsSocketService {
  constructor(private wsManager: WebSocketManagerService) {}

  connect(): Observable<Robot> {
    return this.wsManager.connect<Robot>('robots');
  }
}
