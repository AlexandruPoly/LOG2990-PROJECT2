import { Component, OnDestroy, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MoveableComponent } from './moveable/moveable';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { LogViewerComponent } from '../log-viewer/log-viewer';
import { ControlBarComponent } from './control-bar/control-bar';
import type { WsLogMessage } from 'types/websocket';
import { Subscription } from 'rxjs';
import { LogsSocketService } from '@app/services/websocket/logs-socket.service';
import { RobotsService } from '@app/services/robots/robots';
import { PresenceSocketService } from '@app/services/websocket/presence-socket.service';
import { WsRobot } from 'types/websocket';
import { RobotStatePipe } from '@app/pipes/robot-state.pipe';
import { MapManagerService } from '@app/services/map-manager/map-manager';
import { RobotsService } from '@app/services/robots/robots';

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
    MatIconModule,
  ],
})
export class MapPageComponent implements OnInit, AfterViewInit, OnDestroy {
  private sub: Subscription = new Subscription();
  logs: WsLogMessage[] = [];
  get robots() {
    return this.robotsService.robots;
  }
  isPrimary = false;
  selectedRobotId: string | null = null;
  clickMode = 'select';

  @ViewChild('mapCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  constructor(
    private robotsService: RobotsService,
    private logsSocket: LogsSocketService,
    private presenceSocket: PresenceSocketService,
    public mapManager: MapManagerService,
    public robotsService: RobotsService,
  ) {}

  ngOnInit() {
    this.sub.add(this.logsSocket.connect().subscribe((log) => this.logs.push(log)));

    // Propagation depuis MapManager: si la sélection change dans le service (ex: clic sur la map),
    // on met à jour l'ID sélectionné dans la page pour garder l'UI synchronisée.
    this.sub.add(
      this.mapManager.selectedRobot$.subscribe((robotId) => {
        this.selectedRobotId = robotId;
      }),
    );

    this.sub.add(
      // Update primary status from presence stream
      this.presenceSocket.connect().subscribe((_isPrimary) => {
        this.isPrimary = _isPrimary;
      }),
    );

    this.sub.add(
      this.robotsSocket.connect().subscribe({
        next: (robot: WsRobotStatus) => {
          if (robot.robot_id === 'limo1') {
            this.robots[0] = robot;
          } else if (robot.robot_id === 'limo2') {
            this.robots[1] = robot;
          }
          if (!this.selectedRobotId && !this.mapManager.currentSelectedRobot) {
            this.mapManager.selectRobot(robot.robot_id);
          }
          this.robotsService.checkBatteryAndTrigger(robot);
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

  onCanvasMouseDown(event: MouseEvent) {
    this.mapManager.handleCanvasMouseDown(event);
  }

  onCanvasMouseMove(event: MouseEvent) {
    this.mapManager.handleCanvasMouseMove(event);
  }

  onCanvasMouseUp(event: MouseEvent) {
    this.mapManager.handleCanvasMouseUp(event);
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
  logsW = 400;
  logsH = 800;

  get rightX() {
    return window.innerWidth;
  }
  get bottomY() {
    return window.innerHeight;
  }

  selectRobot(robotId: string) {
    // If already selected, do nothing — clicking the tab should not toggle selection.
    if (this.mapManager.currentSelectedRobot === robotId) return;

    // Delegate selection to the MapManager (it will emit through selectedRobot$).
    this.mapManager.selectRobot(robotId);
  }

  getBatteryPercent(robot: WsRobot | undefined): number | null {
    if (!robot) return null;
    const pct = this.robotsService.batteryPercent(robot);
    if (pct == null) return null;
    // convert 0-1 float to integer percent (0-100), keep only integer part
    return Math.round(pct * 100);
  }
}
