import { Component, OnInit, OnDestroy, Input } from '@angular/core';
import { NgStyle } from '@angular/common';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RobotsService } from '@app/services/robots/robots';
import { TrajectoryService } from '@app/services/trajectory/trajectory.service';
import { RobotControlService } from '@app/services/robot-control/robot-control.service';
import { MapManagerService } from '@app/services/map-manager/map-manager';
import { Subscription } from 'rxjs';
import { RobotState } from '@app/models/robot.model';

@Component({
  selector: 'app-control-bar',
  standalone: true,
  imports: [MatExpansionModule, MatButtonModule, MatIconModule, NgStyle],
  templateUrl: './control-bar.html',
  styleUrls: ['./control-bar.scss'],
})
export class ControlBarComponent implements OnInit, OnDestroy {
  constructor(
    private robotControlService: RobotControlService,
    private robotsService: RobotsService,
    private trajectoryService: TrajectoryService,
    private mapManager: MapManagerService,
  ) {}
  
  isRunning = false;
  private robotSubscription?: Subscription;
  @Input() selectedRobotId: string | null = null;
  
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
      this.robotControlService.startAll().subscribe({
        next: (response) => {
          console.log('Mission started:', response);
        },
        error: (error: unknown) => {
          console.error('Error starting mission:', error);
          this.isRunning = false;
        },
      });
    } else {
      this.robotControlService.stopAll().subscribe({
        next: (response) => {
          console.log('Mission finished:', response);
        },
        error: (error: unknown) => {
          console.error('Error finishing mission:', error);
          this.isRunning = true;
        },
      });
    }
  }
  
  identify() {
    const targetId = this.selectedRobotId ?? 'limo1';
    this.robotControlService.identify([targetId]).subscribe({
      next: (response) => {
        console.log('Identify command sent:', response);
      },
      error: (error: unknown) => {
        console.error('Error sending identify command:', error);
      },
    });
  }
  
  identify_2() {
    const targetId = this.selectedRobotId ?? 'limo2';
    this.robotControlService.identify([targetId]).subscribe({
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
    this.robotControlService.stopAll().subscribe({
      next: (response) => {
        console.log('Stop all command sent:', response);
      },
      error: (error: unknown) => {
        console.error('Error stopping robots:', error);
        alert("Erreur lors de l'arrêt des robots");
      },
    });
  }

  p2p() {
    const targetId = this.selectedRobotId ?? 'all';
    this.robotControlService.p2p([targetId]).subscribe({
      next: (response) => {
        console.log('P2P command sent:', response);
      },
      error: (error) => {
        console.error('Error sending P2P command:', error);
      },
    });
  }
}
