import { Component, OnDestroy, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { MoveableComponent } from "./moveable/moveable";
import { LogViewerComponent } from "../log-viewer/log-viewer";
import { ControlBarComponent } from './control-bar/control-bar';
import { LogMessage } from '@app/models/log.model';
import { Subscription } from 'rxjs';
import { LogsSocketService } from '@app/services/websocket/logs-socket.service';
import { RobotsSocketService } from '@app/services/websocket/robots-socket.service';
import { DatePipe } from '@angular/common';
import { Robot } from '@app/models/robot.model';

@Component({
  selector: 'app-map-page',
  imports: [RouterModule, MoveableComponent, ControlBarComponent, LogViewerComponent],
  standalone: true,
  imports: [RouterModule, MoveableComponent, ControlBarComponent, DatePipe],
  templateUrl: './map-page.html',
  styleUrl: './map-page.scss',
})
export class MapPage implements OnInit, OnDestroy {
  private sub: Subscription = new Subscription();
  logs: LogMessage[] = [];
  robots: Robot[] = [];

  constructor(
    private robotsSocket: RobotsSocketService, 
    private logsSocket: LogsSocketService,
  ) 
  {}

  ngOnInit() {
    this.sub.add(
      this.logsSocket.connect().subscribe({
        next: (log) => {
          this.logs.push(log);
          if (this.logs.length > 20) this.logs.shift();
        }
      })
    );

    this.sub.add(
      this.robotsSocket.connect().subscribe({
        next: (robot) => {
          if (robot.robot_id === 'limo1') {
            this.robots[0] = robot;
          } else if (robot.robot_id === 'limo2') {
            this.robots[1] = robot;
          }
        }
      })
    );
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
