import { Component, OnDestroy, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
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
import { PresenceSocketService } from '@app/services/websocket/presence-socket.service';
import { Robot } from '@app/models/robot.model';
import { RobotStatePipe } from '@app/pipes/robot-state.pipe';
import { MapManagerService } from '@app/services/map-manager/map-manager';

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
export class MapPageComponent implements OnInit, AfterViewInit, OnDestroy {
  private sub: Subscription = new Subscription();
  logs: LogMessage[] = [];
  robots: Robot[] = [];
  isPrimary = false;
  selectedRobotId: string | null = null;
  clickMode = 'select';

  @ViewChild('mapCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  constructor(
    private robotsSocket: RobotsSocketService,
    private logsSocket: LogsSocketService,
    private presenceSocket: PresenceSocketService,
    public mapManager: MapManagerService,
  ) {}

  ngOnInit() {
    this.sub.add(this.logsSocket.connect().subscribe((log) => this.logs.push(log)));

    this.sub.add(
      this.presenceSocket.connect().subscribe((isPrimary) => (this.isPrimary = isPrimary)),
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

  ngAfterViewInit() {
    this.mapManager.registerCanvas(this.canvasRef.nativeElement);
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  onCanvasClick(event: MouseEvent) {
    this.mapManager.handleCanvasClick(event);
  }

  setClickMode(mode: 'select' | 'geofence' | 'trajectory') {
    this.mapManager.setClickMode(mode);
    this.clickMode = mode;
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
