import { Injectable, NgZone } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { map } from 'rxjs/operators';

export interface RobotState {
  robot_id: string;
  state: 'waiting' | 'in_action' | 'stopped';
}

@Injectable({ providedIn: 'root' })
export class RobotStatusWsService {
  private ws?: WebSocket;
  private robots$ = new BehaviorSubject<Record<string, RobotState>>({});

  constructor(private zone: NgZone) {}

  connect(url = 'ws://localhost:8000/ws/status') {
    this.ws = new WebSocket(url);

    this.ws.onmessage = (event) => {
      this.zone.run(() => {
        const payload = JSON.parse(event.data);
        if (payload.robot_id && payload.state) {
          console.log('Received robot status:', payload);
          const current = { ...this.robots$.value };
          current[payload.robot_id] = {
            robot_id: payload.robot_id,
            state: payload.state as 'waiting' | 'in_action' | 'stopped'
          };
          this.robots$.next(current);
        }
      });
    };

    this.ws.onclose = () => {
      // reconnexion automatique
      setTimeout(() => this.connect(url), 3000);
    };
  }

  robot$(id: string) {
    return this.robots$.asObservable().pipe(
      map((rec: Record<string, RobotState>) => rec[id])
    );
  }
}
