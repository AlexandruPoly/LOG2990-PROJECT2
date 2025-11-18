import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { WebSocketManagerService } from './websocket-manager.service';
import { WsMapUpdate } from 'types/websocket';

@Injectable({ providedIn: 'root' })
export class MapsSocketService {
  constructor(private wsManager: WebSocketManagerService) {}

  connect(): Observable<WsMapUpdate> {
    return this.wsManager.connect<WsMapUpdate>('maps');
  }
}
