import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common'; // Usually needed for imports
import { MatExpansionModule } from '@angular/material/expansion';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

// --- New Services ---
import { RobotApiService } from '@app/services/api/robot-api.service'; // Replaces RobotControlService
import { TrajectoryService } from '@app/services/state/trajectory.service';
import { RobotsService } from '@app/services/robots/robots';
import { MapManagerService } from '@app/services/map-manager/map-manager';

import { Subscription } from 'rxjs';
import { RobotState } from '@app/models/robot.model'; // Ensure this enum still exists or matches API types

@Component({
  selector: 'app-control-bar',
  standalone: true,
  imports: [CommonModule, MatExpansionModule, MatButtonModule, MatIconModule],
  templateUrl: './control-bar.html',
  styleUrls: ['./control-bar.scss'],
})
export class ControlBarComponent implements OnInit, OnDestroy {
  constructor(
    private robotApi: RobotApiService, // Renamed for clarity
    private robotsService: RobotsService,
    private trajectoryService: TrajectoryService,
    private mapManager: MapManagerService,
  ) {}

  isRunning = false;
  private robotSubscription?: Subscription;

  ngOnInit() {
    this.robotSubscription = this.robotsService.connect().subscribe({
      next: (robot) => {
        // Logic remains mostly the same, assuming 'robot.state' comes from WebSocket
        if (robot.state === RobotState.InMission || robot.state === RobotState.InAction) {
          this.isRunning = true;
        } else if (robot.state === RobotState.Waiting) {
          const allWaiting = this.robotsService.robots.every((r) => r.state === RobotState.Waiting);
          if (allWaiting) {
            this.isRunning = false;
          }
        }
      },
      error: (error) => console.error('Error receiving robot status:', error),
    });
  }

  ngOnDestroy() {
    this.robotSubscription?.unsubscribe();
  }

  toggleStartFinishMission() {
    // Optimistic UI Update
    this.isRunning = !this.isRunning;

    const payload = { robot_ids: ['all'] }; // Match strict API type

    if (this.isRunning) {
      this.robotApi.startMission(payload).subscribe({
        next: (response) => console.log('Mission started:', response),
        error: (error) => {
          console.error('Error starting mission:', error);
          this.isRunning = false; // Revert on error
        },
      });
    } else {
      this.robotApi.stopMission(payload).subscribe({
        next: (response) => console.log('Mission finished:', response),
        error: (error) => {
          console.error('Error finishing mission:', error);
          this.isRunning = true; // Revert on error
        },
      });
    }
  }

  identify(robotId: string) {
    // New API requires an array of strings in the body
    this.robotApi.identify({ robot_ids: [robotId] }).subscribe({
      next: (res) => console.log(`Identify ${robotId} sent:`, res),
      error: (err) => console.error(`Error identifying ${robotId}:`, err),
    });
  }
  
  getWaypointCount(): number {
    return this.mapManager.trajectoryWaypoints.length;
  }

  canSendTrajectory(): boolean {
    return this.getWaypointCount() > 0 && this.mapManager.clickMode === 'trajectory';
  }

  sendTrajectory() {
    // 1. Configure the service with the correct robot
    const selectedRobot = this.mapManager['selectedRobot'] || 'limo1';
    this.trajectoryService.setSelectedRobot(selectedRobot);

    // 2. Delegate logic to service
    this.trajectoryService.sendTrajectory().subscribe({
      next: (res) => {
        console.log('Trajectory sent:', res);
        alert(`Trajectoire envoyée au robot ${selectedRobot}!`);
        // Optional: clear after sending?
        // this.clearTrajectory(); 
      },
      error: (err) => {
        console.error('Error sending trajectory:', err);
        alert(`Erreur: ${err.message || err}`);
      }
    });
  }

  clearTrajectory() {
    // Clear both Service and MapManager
    this.trajectoryService.clearWaypoints();
    console.log('Trajectory cleared');
  }

  returnToBase() {
    const selectedRobot = this.mapManager['selectedRobot'] || 'limo1';

    this.robotApi.returnToBase({ robot_id: selectedRobot }).subscribe({
      next: (res) => {
        console.log('Return to base sent:', res);
        alert(`Robot ${selectedRobot} retourne à la base !`);
      },
      error: (err) => {
        console.error('Error returning to base:', err);
        alert(`Erreur: ${err}`);
      },
    });
  }

  stopAll() {
    this.robotApi.stopMission({ robot_ids: ['all'] }).subscribe({
      next: (res) => console.log('Stop all sent:', res),
      error: (err) => {
        console.error('Error stopping robots:', err);
        alert("Erreur lors de l'arrêt des robots");
      },
    });
  }
}