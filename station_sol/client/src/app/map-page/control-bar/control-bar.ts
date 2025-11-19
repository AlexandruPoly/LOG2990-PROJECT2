import { Component, OnInit, OnDestroy, Input } from '@angular/core';
import { NgStyle } from '@angular/common';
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
  imports: [MatExpansionModule, MatButtonModule, MatIconModule, NgStyle],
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
  
  returnToBase() {
  throw new Error('Method not implemented.');
  }
  identify() {
    const targetId = this.selectedRobotId ?? 'limo1';
    this.requests.post('robots/identify', { robot_ids: [targetId] }).subscribe({
      next: (response) => {
        console.log('Identify command sent:', response);
      },
      error: (error) => {
        console.error('Error sending identify command:', error);
      },
    });
  }
  
  identify_2() {
    const targetId = this.selectedRobotId ?? 'limo2';
    this.requests.post('robots/identify', { robot_ids: [targetId] }).subscribe({
      next: (response) => {
        console.log('Identify command sent:', response);
      },
      error: (error) => {
        console.error('Error sending identify command:', error);
      },
    });
  }

  p2p() {
    const targetId = this.selectedRobotId ?? 'all';
    this.requests.post('missions/p2p', { robot_ids: [targetId] }).subscribe({
      next: (response) => {
        console.log('P2P command sent:', response);
      },
      error: (error) => {
        console.error('Error sending P2P command:', error);
      },
    });
  }
}
