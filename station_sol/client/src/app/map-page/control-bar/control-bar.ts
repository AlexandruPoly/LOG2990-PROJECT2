import { Component, OnInit, OnDestroy } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Requests } from '@app/services/requests/requests.service';
import { RobotsService } from '@app/services/robots/robots';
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
  ) {}

  isRunning = false;
  private robotSubscription?: Subscription;

  ngOnInit() {
    //state du bouton start/finish mission based on robot states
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
      // Start the mission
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
      // Stop the mission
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
}
