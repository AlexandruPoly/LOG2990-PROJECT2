import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { WebSocketManagerService } from './websocket-manager.service';
import { WsMessage } from 'types/websocket';

@Injectable({ providedIn: 'root' })
export class MessagesSocketService {
  constructor(private wsManager: WebSocketManagerService) {}

  connect(): Observable<WsMessage> {
    return this.wsManager.connect<WsMessage>('messages');
  }
}
