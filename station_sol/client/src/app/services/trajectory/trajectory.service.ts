import { Injectable } from '@angular/core';
import { Requests } from '../requests/requests.service';

export interface Waypoint {
  x: number;
  y: number;
  theta?: number;
}

@Injectable({
  providedIn: 'root',
})
export class TrajectoryService {
  private waypoints: Waypoint[] = [];
  private selectedRobotId: string | null = null;
  private isTrajectoryMode = false;

  constructor(private requests: Requests) {}

  setTrajectoryMode(enabled: boolean): void {
    this.isTrajectoryMode = enabled;
    if (!enabled) {
      this.clearWaypoints();
    }
  }

  isInTrajectoryMode(): boolean {
    return this.isTrajectoryMode;
  }

  setSelectedRobot(robotId: string | null): void {
    this.selectedRobotId = robotId;
  }

  getSelectedRobot(): string | null {
    return this.selectedRobotId;
  }

  addWaypoint(x: number, y: number, theta: number = 0): void {
    this.waypoints.push({ x, y, theta });
  }

  removeLastWaypoint(): void {
    this.waypoints.pop();
  }

  clearWaypoints(): void {
    this.waypoints = [];
  }

  getWaypoints(): Waypoint[] {
    return [...this.waypoints];
  }

  getWaypointCount(): number {
    return this.waypoints.length;
  }

  sendTrajectory(): Promise<unknown> {
    if (!this.selectedRobotId) {
      return Promise.reject('No robot selected');
    }

    if (this.waypoints.length === 0) {
      return Promise.reject('No waypoints defined');
    }

    const payload = {
      robot_id: this.selectedRobotId,
      waypoints: this.waypoints,
    };

    return new Promise((resolve, reject) => {
      this.requests.post('robots/trajectory', payload).subscribe({
        next: (response) => {
          console.log('Trajectory sent successfully:', response);
          resolve(response);
        },
        error: (error) => {
          console.error('Error sending trajectory:', error);
          reject(error);
        },
      });
    });
  }

  returnToBase(robotId: string): Promise<unknown> {
    const payload = {
      robot_id: robotId,
    };

    return new Promise((resolve, reject) => {
      this.requests.post('robots/return_to_base', payload).subscribe({
        next: (response) => {
          console.log('Return to base command sent successfully:', response);
          resolve(response);
        },
        error: (error) => {
          console.error('Error sending return to base command:', error);
          reject(error);
        },
      });
    });
  }
}
