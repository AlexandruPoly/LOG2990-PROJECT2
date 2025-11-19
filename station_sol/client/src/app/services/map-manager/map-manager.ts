import { Injectable } from '@angular/core';
import { MapsSocketService } from '@app/services/websocket/maps-socket.service';
import { RobotsPoseSocketService } from '@app/services/websocket/robots-pose-socket.service';
import { WsMapUpdate, WsRobotPose } from 'types/websocket';
import { Subscription } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class MapManagerService {
  private sub = new Subscription();

  private canvas: HTMLCanvasElement | null = null;

  map: WsMapUpdate | null = null;
  poses: Record<string, WsRobotPose | null> = {
    limo1: null,
    limo2: null,
  };

  // --- NEW COLORS ---
  private robotColors: Record<string, string> = {
    limo1: "#3498db", // blue
    limo2: "#e67e22", // orange
  };

  private highlightColor = "#ffffff"; // white outline
  private geofenceColor = "#ff0000"; // red geofence

  private selectedRobot: string | null = null;

  geofence: { x1: number; y1: number; x2: number; y2: number } | null = null;

  private fenceDraftStart: { x: number; y: number } | null = null;

  public clickMode: 'select' | 'geofence' | 'trajectory' = 'select';

  constructor(
    private mapsSocket: MapsSocketService,
    private posesSocket: RobotsPoseSocketService
  ) {
    this.initializeWebsocketSubscriptions();
  }

  registerCanvas(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
  }

  private initializeWebsocketSubscriptions() {
    this.sub.add(
      this.mapsSocket.connect().subscribe(map => {
        this.updateMap(map);
        this.draw();
      })
    );

    this.sub.add(
      this.posesSocket.connect().subscribe(pose => {
        this.updatePose(pose);
        this.draw();
      })
    );
  }

  changeClickMode(mode: 'select' | 'geofence' | 'trajectory') {
    if (this.clickMode === mode) return;
    if (this.clickMode === 'geofence') {
      this.fenceDraftStart = null;
    }
    this.clickMode = mode;
  }

  handleGeofencePoint(x: number, y: number) {
    if (this.clickMode !== 'geofence') return;
    // First click = start draft
    if (!this.fenceDraftStart) {
      this.fenceDraftStart = { x: x, y: y };
      return;
    }

    // Second click = finalize fence
    this.geofence = {
      x1: this.fenceDraftStart.x,
      y1: this.fenceDraftStart.y,
      x2: x,
      y2: y,
    };

    this.fenceDraftStart = null;

    this.draw();
  }

  renderGeofence(ctx: CanvasRenderingContext2D, fence: { x1: number; y1: number; x2: number; y2: number }) {
    const p1 = { x: fence.x1, y: fence.y1 };
    const p2 = { x: fence.x2, y: fence.y2 };
    if (!p1 || !p2) return;

    const x = Math.min(p1.x, p2.x);
    const y = Math.min(p1.y, p2.y);
    const w = Math.abs(p2.x - p1.x);
    const h = Math.abs(p2.y - p1.y);

    ctx.save();
    ctx.strokeStyle = this.geofenceColor;
    ctx.lineWidth = 2;

    ctx.setLineDash([6, 4]);
    ctx.strokeRect(x, y, w, h);

    ctx.restore();
  }

  updateMap(map: WsMapUpdate) {
    if (map.robot === "limo2") {
      return;
    }
    this.map = map;
  }

  updatePose(pose: WsRobotPose) {
    this.poses[pose.robot] = pose;
  }

  getSelectedRobot(): string | null {
    return this.selectedRobot;
  }

  selectRobot(robot: string | null) {
    if (this.selectedRobot === robot) {
      this.selectedRobot = null;
    } else {
      this.selectedRobot = robot;
    }
    this.draw();
  }

  renderMap(map: WsMapUpdate): CanvasRenderingContext2D | null {
    if (!this.canvas) return null;

    const ctx = this.canvas.getContext('2d');
    if (!ctx) return null;

    const { width: mapW, height: mapH, data } = map;
    const canvasW = this.canvas.width;
    const canvasH = this.canvas.height;

    // Create image data for the map
    const imgData = ctx.createImageData(mapW, mapH);
    let idx = 0;

    for (let y = 0; y < mapH; y++) {
      for (let x = 0; x < mapW; x++) {
        const v = data[y][x];
        imgData.data[idx++] = v;
        imgData.data[idx++] = v;
        imgData.data[idx++] = v;
        imgData.data[idx++] = 255;
      }
    }

    // Clear canvas
    ctx.clearRect(0, 0, canvasW, canvasH);

    // Draw centered
    ctx.putImageData(imgData, 0, 0);

    return ctx;
  }


  renderRobot(ctx: CanvasRenderingContext2D, map: WsMapUpdate, pose: WsRobotPose) {
    const { x, y, yaw } = pose;
    const { origin_x, origin_y, resolution, height } = map;

    // Convert world → pixel inside the map
    const px = (x - origin_x) / resolution;
    const py = height - (y - origin_y) / resolution;

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-yaw);

    const baseColor = this.robotColors[pose.robot] || "#aaaaaa";
    const isSelected = this.selectedRobot === pose.robot;

    ctx.fillStyle = baseColor;
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(-10, 6);
    ctx.lineTo(-10, -6);
    ctx.closePath();
    ctx.fill();

    if (isSelected) {
      ctx.lineWidth = 3;
      ctx.strokeStyle = this.highlightColor;
      ctx.beginPath();
      ctx.moveTo(12, 0);
      ctx.lineTo(-10, 6);
      ctx.lineTo(-10, -6);
      ctx.closePath();
      ctx.stroke();
    }

    ctx.restore();
  }


  draw() {
    if (!this.map) return;

    const ctx = this.renderMap(this.map);
    if (!ctx) return;

    const poseLimo1 = this.poses["limo1"];
    // const poseLimo2 = this.poses["limo2"];
    if (poseLimo1) this.renderRobot(ctx, this.map, poseLimo1);
    // if (poseLimo2) this.renderRobot(ctx, this.map, poseLimo2);

    if (this.geofence) {
      this.renderGeofence(ctx, this.geofence);
    }
  }

  canvasClickToWorld(px: number, py: number): { x: number, y: number } | null {
    if (!this.map || !this.canvas) return null;

    const map = this.map;

    // First convert pixel → pixel inside map
    const mapPx = px
    const mapPy = py

    // Ignore clicks outside map
    if (mapPx < 0 || mapPy < 0 || mapPx >= map.width || mapPy >= map.height) {
      return null;
    }

    // Convert pixel → world (map origin + resolution scaling)
    const worldX = map.origin_x + mapPx * map.resolution;
    const worldY = map.origin_y + (map.height - mapPy) * map.resolution;

    return { x: worldX, y: worldY };
  }

  handleCanvasClick(event: MouseEvent) {
    if (!this.canvas) return;

    const rect = this.canvas.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;

    // 1. Check if user clicked a robot
    const robot = this.getRobotAtPixel(px, py);
    if (robot) {
      this.selectRobot(robot);
      return;
    }
    
    this.handleGeofencePoint(px, py);
  }


  // --- click detection ---
  getRobotAtPixel(px: number, py: number): string | null {
    if (!this.map) return null;

    const { origin_x, origin_y, resolution, height } = this.map;

    for (const robotName in this.poses) {
      const pose = this.poses[robotName];
      if (!pose) continue;

      const rx = (pose.x - origin_x) / resolution;
      const ry = height - (pose.y - origin_y) / resolution;

      const hitRadius = 15;
      const dx = px - rx;
      const dy = py - ry;

      if (dx * dx + dy * dy <= hitRadius * hitRadius) {
        return robotName;
      }
    }

    return null;
  }
}
