import { Injectable } from '@angular/core';
import { Requests } from '@app/services/requests/requests.service';
import { Observable } from 'rxjs';

export interface RobotCommandResponse {
  status: string;
  robot_ids?: string[];
  message?: string;
}

@Injectable({
  providedIn: 'root',
})
export class RobotControlService {
  constructor(private requests: Requests) {}

  startMission(robotIds: string[]): Observable<RobotCommandResponse> {
    return this.requests.post('robots/start', { robot_ids: robotIds });
  }

  stopMission(robotIds: string[]): Observable<RobotCommandResponse> {
    return this.requests.post('robots/stop', { robot_ids: robotIds });
  }

  stopAll(): Observable<RobotCommandResponse> {
    return this.requests.post('robots/stop', { robot_ids: ['all'] });
  }

  identify(robotIds: string[]): Observable<RobotCommandResponse> {
    return this.requests.post('robots/identify', { robot_ids: robotIds });
  }

  startAll(): Observable<RobotCommandResponse> {
    return this.startMission(['all']);
  }

  p2p(robotIds: string[]): Observable<RobotCommandResponse> {
    return this.requests.post('robots/p2p', { robot_ids: robotIds });
  }
}
