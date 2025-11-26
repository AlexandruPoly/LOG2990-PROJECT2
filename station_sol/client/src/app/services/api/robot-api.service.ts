import { Injectable } from '@angular/core';
import { Requests } from '@app/services/requests/requests.service';
import { Observable } from 'rxjs';
import { MultiRobotReq, GoalPoseReq, TrajectoryReq, ReturnToBaseReq } from '@app/models/api-types';


export interface RobotCommandResponse {
  status: string;
  robot_ids?: string[];
  message?: string;
}

@Injectable({
  providedIn: 'root',
})
export class RobotApiService {
  constructor(private requests: Requests) {}

  // POST /robots/start
  startMission(body: MultiRobotReq): Observable<RobotCommandResponse> {
    return this.requests.post('robots/start', body);
  }

  // POST /robots/start
  startAll(): Observable<RobotCommandResponse> {
    return this.startMission({robot_ids: ['all']});
  }

  // POST /robots/stop
  stopMission(body: MultiRobotReq): Observable<RobotCommandResponse> {
    return this.requests.post('robots/stop', body);
  }

  // POST /robots/stop
  stopAll(): Observable<RobotCommandResponse> {
    return this.requests.post('robots/stop', { robot_ids: ['all'] });
  }

  // POST /robots/identify
  identify(body: MultiRobotReq): Observable<unknown> {
    return this.requests.post('robots/identify', body);
  }

  // POST /robots/goal_pose
  sendGoalPose(body: GoalPoseReq): Observable<unknown> {
    return this.requests.post('robots/goal_pose', body);
  }

  // POST /robots/trajectory
  sendTrajectory(body: TrajectoryReq): Observable<unknown> {
    return this.requests.post('robots/trajectory', body);
  }

  // POST /robots/return_to_base
  returnToBase(body: ReturnToBaseReq): Observable<unknown> {
    return this.requests.post('robots/return_to_base', body);
  }

  // GET /robots/{robot_id}
  getRobotState(robotId: string): Observable<unknown> {
    // Or define a Robot Schema if you have one
    return this.requests.get(`robots/${robotId}`);
  }

  p2p(robotIds: string[]): Observable<RobotCommandResponse> {
    return this.requests.post('robots/p2p', { robot_ids: robotIds });
  }
}

