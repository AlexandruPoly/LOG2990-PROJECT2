import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MoveableComponent } from './moveable/moveable';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { LogViewerComponent } from '../log-viewer/log-viewer';
import { ControlBarComponent } from './control-bar/control-bar';
import { LogMessage } from '@app/models/log.model';
import { Subscription } from 'rxjs';
import { LogsSocketService } from '@app/services/websocket/logs-socket.service';
import { RobotsSocketService } from '@app/services/websocket/robots-socket.service';
import { RobotsPoseSocketService } from '@app/services/websocket/robots-pose-socket.service';
import { PresenceSocketService } from '@app/services/websocket/presence-socket.service';
import { Robot } from '@app/models/robot.model';
import { MapsSocketService } from '@app/services/websocket/maps-socket.service';
import { RobotStatePipe } from '@app/pipes/robot-state.pipe';
import { WsMapUpdate, WsRobotPose } from 'types/websocket';

@Component({
  selector: 'app-map-page',
  standalone: true,
  templateUrl: './map-page.html',
  styleUrl: './map-page.scss',
  imports: [
    CommonModule,
    RouterModule,
    MoveableComponent,
    ControlBarComponent,
    LogViewerComponent,
    RobotStatePipe,
    MatButtonModule,
    MatIconModule
],
})
export class MapPageComponent implements OnInit, OnDestroy {
  private sub: Subscription = new Subscription();
  logs: LogMessage[] = [];
  robots: Robot[] = [];
  isPrimary = false;
  selectedRobotId: string | null = null;

  latestMapLimo1: WsMapUpdate | null = null;
  latestPoseLimo1: WsRobotPose | null = null;

  constructor(
    private robotsSocket: RobotsSocketService,
    private logsSocket: LogsSocketService,
    private mapsSocket: MapsSocketService,
    private presenceSocket: PresenceSocketService,
    private robotsPoseSocket: RobotsPoseSocketService,
  ) {}

  ngOnInit() {
    this.sub.add(
      this.logsSocket.connect().subscribe({
        next: (log) => this.logs.push(log),
      }),
    );

    this.sub.add(
      this.presenceSocket.connect().subscribe({
        next: (isPrimary) => (this.isPrimary = isPrimary),
      }),
    );

    this.sub.add(
      this.robotsSocket.connect().subscribe({
        next: (robot) => {
          if (robot.robot_id === 'limo1') {
            this.robots[0] = robot;
          } else if (robot.robot_id === 'limo2') {
            this.robots[1] = robot;
          }
          if (!this.selectedRobotId) {
            this.selectedRobotId = robot.robot_id;
          }
        },
      }),
    );

    this.sub.add(
      this.mapsSocket.connect().subscribe({
        next: (map) => {
          if (map.robot === 'limo1') {
            this.latestMapLimo1 = map;
            this.drawMapAndRobot();
          }
        },
      }),
    );

    this.sub.add(
      this.robotsPoseSocket.connect().subscribe({
        next: (robotPose) => {
          if (robotPose.robot === 'limo1') {
            this.latestPoseLimo1 = robotPose;
            this.drawMapAndRobot();
          }
        },
      }),
    );
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  drawMapAndRobot() {
    const map = this.latestMapLimo1;
    const pose = this.latestPoseLimo1;

    if (!map) return;

    const ctx = this.renderMap(map, 'mapCanvasLimo1');
    if (!ctx) return;

    if (pose) {
      this.renderRobot(ctx, map, pose);
    }
  }

  renderMap(map: WsMapUpdate, canvasId: string): CanvasRenderingContext2D | null {
    const canvas = document.getElementById(canvasId) as HTMLCanvasElement;
    if (!canvas) return null;

    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const { width, height, data } = map;

    if (typeof width !== 'number' || typeof height !== 'number') return null;
    if (!data) return null;

    const imgData = ctx.createImageData(width, height);
    let idx = 0;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const value = data[y][x];
        imgData.data[idx++] = value;
        imgData.data[idx++] = value;
        imgData.data[idx++] = value;
        imgData.data[idx++] = 255;
      }
    }

    ctx.putImageData(imgData, 0, 0);
    return ctx;
  }

  renderRobot(ctx: CanvasRenderingContext2D, map: WsMapUpdate, pose: WsRobotPose) {
    const { x, y, yaw } = pose;
    const { origin_x, origin_y, resolution, height } = map;

    // Convert world → pixel
    const pixelX = (x - origin_x) / resolution;
    const pixelY = height - (y - origin_y) / resolution;

    const robotSize = 10;

    ctx.save();
    ctx.translate(pixelX, pixelY);
    ctx.rotate(-yaw);

    ctx.beginPath();
    ctx.moveTo(robotSize, 0);
    ctx.lineTo(-robotSize, robotSize / 2);
    ctx.lineTo(-robotSize, -robotSize / 2);
    ctx.closePath();

    ctx.fillStyle = 'red';
    ctx.fill();

    ctx.restore();
  }

  onHideableToggle(direction: 'left' | 'right' | 'reset', moveable: MoveableComponent) {
    const distance = moveable.width * 0.8;
    let newX = moveable['x']();
    if (direction === 'left') newX -= distance;
    else if (direction === 'right') newX += distance;
    else newX = 5;
    moveable['x'].set(newX);
  }

  controlsW = 800;
  controlsH = 40;
  infosW = 300;
  infosH = 300;
  logsW = 300;
  logsH = 600;

  get rightX() {
    return window.innerWidth;
  }
  get bottomY() {
    return window.innerHeight;
  }

  selectRobot(robotId: string) {
    this.selectedRobotId = robotId;
  }
}
