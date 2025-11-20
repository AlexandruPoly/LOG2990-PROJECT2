import { Component, OnInit, OnDestroy } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Requests } from '@app/services/requests/requests.service';
import { RobotsService } from '@app/services/robots/robots';
import { TrajectoryService } from '@app/services/trajectory/trajectory.service';
import { MapManagerService } from '@app/services/map-manager/map-manager';
import { Subscription } from 'rxjs';
import { RobotState } from '@app/models/robot.model';

@Component({
  selector: 'app-control-bar',
  standalone: true,
  imports: [MatExpansionModule, MatButtonModule, MatIconModule],
  templateUrl: './control-bar.html',
  styleUrls: ['./control-bar.scss'],
})
export class ControlBarComponent implements OnInit, OnDestroy {
  constructor(
    private requests: Requests,
    private robotsService: RobotsService,
    private trajectoryService: TrajectoryService,
    private mapManager: MapManagerService,
  ) {}

  isRunning = false;
  private robotSubscription?: Subscription;

  ngOnInit() {
    this.robotSubscription = this.robotsService.connect().subscribe({
      next: (robot) => {
        if (robot.state === RobotState.InMission || robot.state === RobotState.InAction) {
          this.isRunning = true;
        } else if (robot.state === RobotState.Waiting) {
          const allWaiting = this.robotsService.robots.every((r) => r.state === RobotState.Waiting);
          if (allWaiting) {
            this.isRunning = false;
          }
        }
      },
      error: (error) => {
        console.error('Error receiving robot status:', error);
      },
    });
  }

  ngOnDestroy() {
    this.robotSubscription?.unsubscribe();
  }

  toggleStartFinishMission() {
    this.isRunning = !this.isRunning;
    if (this.isRunning) {
      this.requests.post('robots/start', { robot_ids: ['all'] }).subscribe({
        next: (response) => {
          console.log('Mission started:', response);
        },
        error: (error) => {
          console.error('Error starting mission:', error);
          this.isRunning = false;
        },
      });
    } else {
      this.requests.post('robots/stop', { robot_ids: ['all'] }).subscribe({
        next: (response) => {
          console.log('Mission finished:', response);
        },
        error: (error) => {
          console.error('Error finishing mission:', error);
          this.isRunning = true;
        },
      });
    }
  }

  identify_1() {
    this.requests.post('robots/identify', { robot_ids: ['limo1'] }).subscribe({
      next: (response) => {
        console.log('Identify command sent:', response);
      },
      error: (error) => {
        console.error('Error sending identify command:', error);
      },
    });
  }

  identify_2() {
    this.requests.post('robots/identify', { robot_ids: ['limo2'] }).subscribe({
      next: (response) => {
        console.log('Identify command sent:', response);
      },
      error: (error) => {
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

    this.trajectoryService.sendTrajectory().then(
      (response) => {
        console.log('Trajectory sent successfully:', response);
        alert(
          `Trajectoire envoyée au robot ${selectedRobot} avec ${this.getWaypointCount()} waypoints !`,
        );
      },
      (error) => {
        console.error('Error sending trajectory:', error);
        alert(`Erreur lors de l'envoi de la trajectoire: ${error}`);
      },
    );
  }

  clearTrajectory() {
    this.trajectoryService.clearWaypoints();
    this.mapManager.trajectoryWaypoints = [];
    this.mapManager.draw();
    console.log('Trajectory cleared');
  }

  returnToBase() {
    const selectedRobot = this.mapManager['selectedRobot'] || 'limo1';

    this.trajectoryService.returnToBase(selectedRobot).then(
      (response) => {
        console.log('Return to base command sent successfully:', response);
        alert(`Robot ${selectedRobot} retourne à la base !`);
      },
      (error) => {
        console.error('Error sending return to base command:', error);
        alert(`Erreur lors du retour à la base: ${error}`);
      },
    );
  }

  stopAll() {
    this.requests.post('robots/stop', { robot_ids: ['all'] }).subscribe({
      next: (response) => {
        console.log('Stop all command sent:', response);
      },
      error: (error) => {
        console.error('Error stopping robots:', error);
        alert("Erreur lors de l'arrêt des robots");
      },
    });
  }
}
