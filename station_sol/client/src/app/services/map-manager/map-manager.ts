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
  private selectedRobot: string | null = null;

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

    const { width, height, data } = map;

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

  // --- UPDATED robot rendering with color + optional highlight ---
  renderRobot(ctx: CanvasRenderingContext2D, map: WsMapUpdate, pose: WsRobotPose) {
    const { x, y, yaw } = pose;
    const { origin_x, origin_y, resolution, height } = map;

    const pixelX = (x - origin_x) / resolution;
    const pixelY = height - (y - origin_y) / resolution;

    ctx.save();
    ctx.translate(pixelX, pixelY);
    ctx.rotate(-yaw);

    const baseColor = this.robotColors[pose.robot] || "#aaaaaa";
    const isSelected = this.selectedRobot === pose.robot;

    // --- Draw the triangle (robot body) ---
    ctx.fillStyle = baseColor;
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(-10, 6);
    ctx.lineTo(-10, -6);
    ctx.closePath();
    ctx.fill();

    // --- Draw highlight outline if selected ---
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
