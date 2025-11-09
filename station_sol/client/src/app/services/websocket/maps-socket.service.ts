import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { WebSocketManagerService } from './websocket-manager.service';
import { Map } from '@app/models/map.model';

@Injectable({ providedIn: 'root' })
export class MapsSocketService {
  constructor(private wsManager: WebSocketManagerService) {}

  connect(): Observable<Map> {
    return this.wsManager.connect<Map>('maps');
  }
}
