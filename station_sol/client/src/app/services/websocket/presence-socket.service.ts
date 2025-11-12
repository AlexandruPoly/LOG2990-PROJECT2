import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, distinctUntilChanged, tap } from 'rxjs/operators';
import { WebSocketManagerService } from './websocket-manager.service';

interface PresenceMessage {
  type: string;
  primary?: boolean;
  [key: string]: unknown;
}

@Injectable({ providedIn: 'root' })
export class PresenceSocketService {
  private readonly _isPrimary$ = new BehaviorSubject<boolean>(false);
  readonly isPrimary$: Observable<boolean> = this._isPrimary$
    .asObservable()
    .pipe(distinctUntilChanged());

  constructor(private wsManager: WebSocketManagerService) {}

  connect(): Observable<boolean> {
    return this.wsManager.connect<PresenceMessage>('presence').pipe(
      map((msg) => (msg?.type === 'role' ? !!msg.primary : false)),
      tap((isPrimary) => this._isPrimary$.next(isPrimary)),
    );
  }
}
