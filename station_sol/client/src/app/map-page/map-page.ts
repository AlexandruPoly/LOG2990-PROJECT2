import { Component, OnDestroy, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { MoveableComponent } from './moveable/moveable';
import { ControlBarComponent } from './control-bar/control-bar';
import { LogMessage } from '@app/models/log.model';
import { Subscription } from 'rxjs';
import { LogsService } from '@app/services/logs/logs';
import { DatePipe } from '@angular/common';
import { RobotsService } from '@app/services/robots/robots';
import { AsyncPipe } from '@angular/common';
import { Robot } from '@app/models/robot.model';

@Component({
  selector: 'app-map-page',
  standalone: true,
  imports: [RouterModule, MoveableComponent, ControlBarComponent, DatePipe, AsyncPipe],
  templateUrl: './map-page.html',
  styleUrl: './map-page.scss',
})
export class MapPage implements OnInit, OnDestroy {
  constructor(private robotsService: RobotsService, private logsService: LogsService) {}
  private sub: Subscription = new Subscription();
  logs: LogMessage[] = [];
  robots: Robot[] = [];

  ngOnInit() {
    // subscribe to logs and robots
    const logsSub = this.logsService.connect().subscribe({
      next: (log) => {
        this.logs.push(log);
        if (this.logs.length > 20) this.logs.shift();
      }
    });

    const robotsSub = this.robotsService.connect().subscribe({
      next: (robot) => {
        if (robot.robot_id === 'limo_1') {
          this.robots[0] = robot;
        } else if (robot.robot_id === 'limo_2') {
          this.robots[1] = robot;
        }
      }
    });

    this.sub.add(logsSub);
    this.sub.add(robotsSub);
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  onHideableToggle(direction: 'left' | 'right' | 'reset', moveable: MoveableComponent) {
    const distance = moveable.width * 0.8;
    let newX = moveable['x']();
    if (direction === 'left') newX -= distance;
    else if (direction === 'right') newX += distance;
    else newX = 5;
    moveable['x'].set(newX);
  }

  controlsW = 600;
  controlsH = 40;
  infosW = 300;
  infosH = 400;
  logsW = 300;
  logsH = 600;

  get rightX() { return window.innerWidth; }
  get bottomY() { return window.innerHeight; }
}
