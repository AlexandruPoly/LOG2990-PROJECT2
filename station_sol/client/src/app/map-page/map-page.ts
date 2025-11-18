import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MoveableComponent } from './moveable/moveable';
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
  ],
})
export class MapPageComponent implements OnInit, OnDestroy {
  private sub: Subscription = new Subscription();
  logs: LogMessage[] = [];
  robots: Robot[] = [];
  isPrimary = false;

  latestMapLimo1: WsMapUpdate | null = null;
  latestPoseLimo1: WsRobotPose | null = null;
  latestMapLimo2: WsMapUpdate | null = null;
  latestPoseLimo2: WsRobotPose | null = null;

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
        },
      }),
    );

    this.sub.add(
      this.mapsSocket.connect().subscribe({
        next: (map) => {
          console.log('Received map for:', map.robot);
          if (map.robot === 'limo1') {
            this.latestMapLimo1 = map;
            this.drawMapAndRobotLimo1();
          } else if (map.robot === 'limo2') {
            this.latestMapLimo2 = map;
            this.drawMapAndRobotLimo2();
          }
        },
      }),
    );

    this.sub.add(
      this.robotsPoseSocket.connect().subscribe({
        next: (robotPose) => {
          if (robotPose.robot === 'limo1') {
            this.latestPoseLimo1 = robotPose;
            this.drawMapAndRobotLimo1();
          } else if (robotPose.robot === 'limo2') {
            this.latestPoseLimo2 = robotPose;
            this.drawMapAndRobotLimo2();
          }
        },
      }),
    );

    // Setup click handler for goal pose
    this.setupMapClickHandler();
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  private currentMap: any = null;

  private setupMapClickHandler() {
    const canvas = document.getElementById('mapCanvasLimo1') as HTMLCanvasElement;
    if (!canvas) return;

    canvas.addEventListener('click', (event) => {
      if (!this.currentMap) {
        console.warn('No map data available yet');
        return;
      }

      const rect = canvas.getBoundingClientRect();
      const clickX = event.clientX - rect.left;
      const clickY = event.clientY - rect.top;

      // Transform canvas coordinates to map coordinates
      const { width, height, resolution, origin_x, origin_y } = this.currentMap;

      // Calculate scaling
      const scaleX = canvas.width / width;
      const scaleY = canvas.height / height;
      const scale = Math.min(scaleX, scaleY);
      const scaledWidth = width * scale;
      const scaledHeight = height * scale;
      const offsetX = (canvas.width - scaledWidth) / 2;
      const offsetY = (canvas.height - scaledHeight) / 2;

      // Check if click is within the scaled image bounds
      if (clickX < offsetX || clickX > offsetX + scaledWidth ||
          clickY < offsetY || clickY > offsetY + scaledHeight) {
        console.warn('Click outside map bounds');
        return;
      }

      // Convert click to scaled map coordinates (pixels in original map)
      const mapX = (clickX - offsetX) / scale;
      const mapY = (clickY - offsetY) / scale;

      // Convert to ROS2 world coordinates
      // In ROS OccupancyGrid: origin is at bottom-left, X right, Y up
      // In canvas rendering: we draw data[y][x], so y=0 is TOP of canvas
      // Therefore we need to flip Y when converting to world coords
      const worldX = origin_x + mapX * resolution;
      const worldY = origin_y + (height - mapY) * resolution;

      console.log(`Canvas click: (${clickX.toFixed(0)}, ${clickY.toFixed(0)})`);
      console.log(`Map pixel: (${mapX.toFixed(1)}, ${mapY.toFixed(1)}) of ${width}x${height}`);
      console.log(`World coords: (${worldX.toFixed(3)}, ${worldY.toFixed(3)})`);
      console.log(`Map origin: (${origin_x.toFixed(3)}, ${origin_y.toFixed(3)}), resolution: ${resolution}`);

      this.sendGoalPose(worldX, worldY);
    });
  }

  private sendGoalPose(x: number, y: number) {
    const apiUrl = this.getApiBaseUrl();
    fetch(`${apiUrl}/robots/goal_pose`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        robot_id: 'limo2', // Send to limo2 (the map being displayed)
        x: x,
        y: y,
        theta: 0.0 // Default orientation
      })
    })
    .then(response => response.json())
    .then(data => console.log('Goal pose sent:', data))
    .catch(error => console.error('Error sending goal pose:', error));
  }

  private getApiBaseUrl(): string {
    const isHttps = window.location.protocol === 'https:';
    const proto = isHttps ? 'https' : 'http';
    const host = window.location.hostname || 'localhost';
    const port = '8000';
    return `${proto}://${host}:${port}`;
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

  get rightX() {
    return window.innerWidth;
  }
  get bottomY() {
    return window.innerHeight;
  }

  renderMap(map: any, canvasId: string) {
    const canvas = document.getElementById(canvasId) as HTMLCanvasElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height, data } = map;

    if (typeof width !== 'number' || typeof height !== 'number') return;
    if (!data) return;

    // Create temporary canvas with original map size
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = width;
    tempCanvas.height = height;
    const tempCtx = tempCanvas.getContext('2d');
    if (!tempCtx) return;

    const imgData = tempCtx.createImageData(width, height);
    let idx = 0;

    // ROS OccupancyGrid: origin at bottom-left, Y-axis up
    // Canvas: origin at top-left, Y-axis down
    // We need to flip Y when rendering
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Flip Y: read from bottom row of data array, write to top row of canvas
        const dataY = height - 1 - y;
        const value = data[dataY][x];
        imgData.data[idx++] = value;
        imgData.data[idx++] = value;
        imgData.data[idx++] = value;
        imgData.data[idx++] = 255;
      }
    }

    tempCtx.putImageData(imgData, 0, 0);

    // Clear main canvas
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Calculate scaling to fit canvas while maintaining aspect ratio
    const scaleX = canvas.width / width;
    const scaleY = canvas.height / height;
    const scale = Math.min(scaleX, scaleY);

    const scaledWidth = width * scale;
    const scaledHeight = height * scale;

    // Center the image
    const offsetX = (canvas.width - scaledWidth) / 2;
    const offsetY = (canvas.height - scaledHeight) / 2;

    // Draw scaled image
    ctx.drawImage(tempCanvas, offsetX, offsetY, scaledWidth, scaledHeight);
  }

  drawMapAndRobotLimo1() {
    if (!this.latestMapLimo1) return;
    
    // Store the map for click-to-navigate
    this.currentMap = this.latestMapLimo1;
    
    // Render the map
    this.renderMap(this.latestMapLimo1, 'mapCanvasLimo1');

    // Draw robot position if available
    if (this.latestPoseLimo1) {
      this.drawRobotOnCanvas('mapCanvasLimo1', this.latestMapLimo1, this.latestPoseLimo1);
    }
  }

  drawMapAndRobotLimo2() {
    if (!this.latestMapLimo2) return;
    
    // Store the map for click-to-navigate (use limo2's map)
    this.currentMap = this.latestMapLimo2;
    
    // Render the map on the same canvas (replace limo1)
    this.renderMap(this.latestMapLimo2, 'mapCanvasLimo1');

    // Draw robot position if available
    if (this.latestPoseLimo2) {
      this.drawRobotOnCanvas('mapCanvasLimo1', this.latestMapLimo2, this.latestPoseLimo2);
    }
  }

  drawRobotOnCanvas(canvasId: string, mapData: WsMapUpdate, robotPose: WsRobotPose) {
    const canvas = document.getElementById(canvasId) as HTMLCanvasElement;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height, resolution, origin_x, origin_y } = mapData;
    const { x, y, yaw } = robotPose;

    // Convert robot world coordinates to map pixel coordinates
    const mapX = (x - origin_x) / resolution;
    const mapY = height - (y - origin_y) / resolution; // Flip Y

    // Scale to canvas coordinates
    const scaleX = canvas.width / width;
    const scaleY = canvas.height / height;
    const scale = Math.min(scaleX, scaleY);
    const scaledWidth = width * scale;
    const scaledHeight = height * scale;
    const offsetX = (canvas.width - scaledWidth) / 2;
    const offsetY = (canvas.height - scaledHeight) / 2;

    const canvasX = offsetX + mapX * scale;
    const canvasY = offsetY + mapY * scale;

    // Draw robot as a circle with direction indicator
    ctx.fillStyle = '#00ff00';
    ctx.beginPath();
    ctx.arc(canvasX, canvasY, 5, 0, 2 * Math.PI);
    ctx.fill();

    // Draw direction arrow
    ctx.strokeStyle = '#00ff00';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(canvasX, canvasY);
    const arrowLength = 15;
    ctx.lineTo(
      canvasX + arrowLength * Math.cos(-yaw), // Negative because canvas Y is flipped
      canvasY + arrowLength * Math.sin(-yaw)
    );
    ctx.stroke();
  }
}
