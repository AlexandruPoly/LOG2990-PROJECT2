// core/websocket/logs-socket.service.ts
import { Injectable, OnDestroy } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { WebSocketManagerService } from './websocket-manager.service';
import { LogMessage } from '@app/models/log.model';

@Injectable({ providedIn: 'root' })
export class LogsSocketService {
  constructor(private wsManager: WebSocketManagerService) {}

  connect(): Observable<LogMessage> {
    return this.wsManager.connect<LogMessage>('logs');
  }
}
