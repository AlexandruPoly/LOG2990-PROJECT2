import { Injectable } from '@angular/core';
import { BehaviorSubject, tap } from 'rxjs';
import { RobotApiService } from '../api/robot-api.service';
import { Waypoint } from '@app/models/api-types';

@Injectable({ providedIn: 'root' })
export class TrajectoryService {
  // The Single Source of Truth
  private waypointsSubject = new BehaviorSubject<Waypoint[]>([]);
  public waypoints$ = this.waypointsSubject.asObservable();

  private selectedRobotId: string | null = null;
  private isTrajectoryMode = false;

  constructor(private robotApi: RobotApiService) {}

  // --- State Management ---

  // Helper to get current value without subscribing
  get currentWaypoints(): Waypoint[] {
    return this.waypointsSubject.value;
  }

  addWaypoint(x: number, y: number, theta: number = 0): void {
    const current = this.waypointsSubject.value;
    this.waypointsSubject.next([...current, { x, y, theta }]);
  }

  clearWaypoints(): void {
    this.waypointsSubject.next([]);
  }

  setTrajectoryMode(enabled: boolean): void {
    this.isTrajectoryMode = enabled;
    if (!enabled) this.clearWaypoints();
  }

  setSelectedRobot(robotId: string | null): void {
    this.selectedRobotId = robotId;
  }

  // --- API Interactions ---

  sendTrajectory() {
    const waypoints = this.waypointsSubject.value;
    const robotId = this.selectedRobotId;

    if (!robotId) throw new Error('No robot selected');
    if (waypoints.length === 0) throw new Error('No waypoints defined');

    const payload = {
      robot_id: robotId,
      waypoints: waypoints,
    };

    return this.robotApi
      .sendTrajectory(payload)
      .pipe(tap(() => console.log('Trajectory sent via Service')));
  }

  returnToBase(robotId: string) {
    return this.robotApi.returnToBase({ robot_id: robotId });
  }
}
