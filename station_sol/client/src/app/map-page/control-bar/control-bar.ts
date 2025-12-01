import { Component, OnInit, OnDestroy, Input } from '@angular/core';
import { NgStyle } from '@angular/common';
import { CommonModule } from '@angular/common';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { RobotApiService } from '@app/services/api/robot-api.service';
import { TrajectoryService } from '@app/services/state/trajectory.service';
import { RobotsService } from '@app/services/robots/robots';
import { MapManagerService } from '@app/services/map-manager/map-manager';

import { Subscription } from 'rxjs';
import { RobotState } from '@app/models/robot.model';

@Component({
  selector: 'app-control-bar',
  standalone: true,
  imports: [CommonModule, MatExpansionModule, MatButtonModule, MatIconModule, NgStyle],
  templateUrl: './control-bar.html',
  styleUrls: ['./control-bar.scss'],
})
export class ControlBarComponent implements OnInit, OnDestroy {
  constructor(
    private robotApi: RobotApiService,
    private robotsService: RobotsService,
    private trajectoryService: TrajectoryService,
    private mapManager: MapManagerService,
  ) { }

  isRunning = false;
  private robotSubscription?: Subscription;
  @Input() selectedRobotId: string | null = null;

  ngOnInit() {
    this.robotSubscription = this.robotsService.connect().subscribe({
      next: (robot) => {
        if (robot.state === RobotState.InMission || robot.state === RobotState.InAction) {
          this.isRunning = true;
        } else if (robot.state === RobotState.Waiting) {
          const allWaiting = this.robotsService.robots().every((r) => r.state === RobotState.Waiting);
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
    this.isRunning = !this.isRunning;

    const payload = { robot_ids: ['all'] };

    if (this.isRunning) {
      this.robotApi.startMission(payload).subscribe({
        next: (response) => console.log('Mission started:', response),
        error: (error) => {
          console.error('Error starting mission:', error);
          this.isRunning = false;
        },
      });
    } else {
      this.robotApi.stopMission(payload).subscribe({
        next: (response) => console.log('Mission finished:', response),
        error: (error) => {
          console.error('Error finishing mission:', error);
          this.isRunning = true;
        },
      });
    }
  }

  identify() {
    const targetId = this.selectedRobotId ?? 'limo1';
    this.robotApi.identify({ robot_ids: [targetId] }).subscribe({
      next: (response) => {
        console.log('Identify command sent:', response);
      },
      error: (error: unknown) => {
        console.error('Error sending identify command:', error);
      },
    });
  }

  getWaypointCount(): number {
    return this.mapManager.trajectoryWaypoints.length;
  }

  canSendTrajectory(): boolean {
    return this.getWaypointCount() > 0 && this.mapManager.clickMode === 'trajectory';
  }

  sendTrajectory() {
    const selectedRobot = this.mapManager['selectedRobot'] || 'limo1';
    this.trajectoryService.setSelectedRobot(selectedRobot);

    this.trajectoryService.sendTrajectory().subscribe({
      next: (res) => {
        console.log('Trajectory sent:', res);
        alert(`Trajectoire envoyée au robot ${selectedRobot}!`);
      },
      error: (err) => {
        console.error('Error sending trajectory:', err);
        alert(`Erreur: ${err.message || err}`);
      },
    });
  }

  clearTrajectory() {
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

  p2p() {
    const targetId = this.selectedRobotId ?? 'all';
    this.robotApi.p2p([targetId]).subscribe({
      next: (response) => {
        console.log('P2P command sent:', response);
      },
      error: (error) => {
        console.error('Error sending P2P command:', error);
      },
    });
  }
}
