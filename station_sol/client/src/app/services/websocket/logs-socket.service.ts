import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { WebSocketManagerService } from './websocket-manager.service';
import { WsLogMessage } from 'types/websocket';

@Injectable({ providedIn: 'root' })
export class LogsSocketService {
  constructor(private wsManager: WebSocketManagerService) {}

  connect(): Observable<WsLogMessage> {
    return this.wsManager.connect<WsLogMessage>('logs');
  }
}
